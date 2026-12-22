// ===== 1. 크리스마스 밤하늘 무대 & 직교 카메라 =====
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b132b);
scene.fog = new THREE.Fog(0x0b132b, 22, 46);

const aspect = window.innerWidth / window.innerHeight;
const viewSize = 10;
const camera = new THREE.OrthographicCamera(
  -viewSize * aspect,
  viewSize * aspect,
  viewSize,
  -viewSize,
  0.1,
  100
);
camera.position.set(11, 13, 12);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// ===== 2. 따뜻한 연말 조명 =====
const ambientLight = new THREE.AmbientLight(0xcbd5e1, 0.72);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xfff1d0, 0.95);
dirLight.position.set(10, 20, 12);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.left = -15;
dirLight.shadow.camera.right = 15;
dirLight.shadow.camera.top = 18;
dirLight.shadow.camera.bottom = -18;
scene.add(dirLight);

const santaLight = new THREE.PointLight(0xffe08a, 1.2, 8);
santaLight.position.set(0, 2, 5);
scene.add(santaLight);

// ===== 3. 박스 도우미 함수 =====
function createBox(w, h, d, color, x = 0, y = 0, z = 0, emissive = 0x000000) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: emissive ? 0.85 : 0
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ===== 4. 눈밭 & 3차선 도로 =====
const laneWidth = 2.2;
const lanePositions = [-laneWidth, 0, laneWidth];

const snowGround = createBox(44, 0.5, 62, 0xe2e8f0, 0, -0.5, 0);
snowGround.castShadow = false;
scene.add(snowGround);

const road = createBox(laneWidth * 3 + 0.8, 0.3, 62, 0x1e293b, 0, -0.15, 0);
road.castShadow = false;
scene.add(road);

const curbs = [];
for (let z = -26; z <= 26; z += 2.5) {
  const color = Math.abs(Math.floor(z)) % 2 === 0 ? 0xdc2626 : 0x16a34a;
  for (const x of [-(laneWidth * 1.5 + 0.45), laneWidth * 1.5 + 0.45]) {
    const curb = createBox(0.28, 0.28, 1.2, color, x, 0.05, z);
    curb.castShadow = false;
    scene.add(curb);
    curbs.push(curb);
  }
}

const laneLines = [];
for (let z = -26; z <= 26; z += 4) {
  for (const x of [-laneWidth / 2, laneWidth / 2]) {
    const line = createBox(0.14, 0.05, 1.8, 0xfef08a, x, 0.03, z, 0xfacc15);
    line.castShadow = false;
    scene.add(line);
    laneLines.push(line);
  }
}

// ===== 5. 반짝이는 전구가 달린 크리스마스 트리 =====
const trees = [];
const treeLights = [];
const bulbColors = [0xff4444, 0xfacc15, 0x38bdf8, 0xf472b6, 0x4ade80];

function createTree(x, z) {
  const tree = new THREE.Group();
  tree.add(createBox(0.45, 0.9, 0.45, 0x78350f, 0, 0.45, 0));
  tree.add(createBox(1.8, 0.9, 1.8, 0x14532d, 0, 1.2, 0));
  tree.add(createBox(1.35, 0.85, 1.35, 0x15803d, 0, 1.95, 0));
  tree.add(createBox(0.85, 0.7, 0.85, 0x16a34a, 0, 2.6, 0));
  tree.add(createBox(0.32, 0.32, 0.32, 0xfacc15, 0, 3.2, 0, 0xfacc15));

  const offsets = [
    [0.82, 1.3, 0.45],
    [-0.78, 1.4, -0.45],
    [0.58, 2.05, -0.45],
    [-0.55, 2.1, 0.45]
  ];
  offsets.forEach(([ox, oy, oz], idx) => {
    const col = bulbColors[idx % bulbColors.length];
    const bulb = createBox(0.18, 0.18, 0.18, col, ox, oy, oz, col);
    bulb.castShadow = false;
    tree.add(bulb);
    treeLights.push(bulb);
  });

  tree.position.set(x, 0, z);
  scene.add(tree);
  trees.push(tree);
}

for (let z = -24; z <= 24; z += 6) {
  createTree(-5.8, z);
  createTree(5.8, z + 2);
}

// ===== 6. 펑펑 내리는 눈송이 파티클 =====
const snowCount = 260;
const snowPositions = new Float32Array(snowCount * 3);
for (let i = 0; i < snowCount; i++) {
  snowPositions[i * 3] = (Math.random() - 0.5) * 36;
  snowPositions[i * 3 + 1] = Math.random() * 18;
  snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 44;
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
const snowMat = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.24,
  transparent: true,
  opacity: 0.9
});
const snowSystem = new THREE.Points(snowGeo, snowMat);
scene.add(snowSystem);

// ===== 7. 복셀 산타 캐릭터 =====
function createSanta() {
  const group = new THREE.Group();
  group.add(createBox(0.32, 0.45, 0.35, 0x0f172a, -0.22, 0.22, 0));
  group.add(createBox(0.32, 0.45, 0.35, 0x0f172a, 0.22, 0.22, 0));
  group.add(createBox(0.9, 0.8, 0.65, 0xdc2626, 0, 0.85, 0));
  group.add(createBox(0.94, 0.16, 0.69, 0x0f172a, 0, 0.65, 0));
  group.add(createBox(0.24, 0.2, 0.72, 0xfacc15, 0, 0.65, 0, 0xfacc15));
  group.add(createBox(0.7, 0.62, 0.62, 0xfed7aa, 0, 1.55, 0));
  group.add(createBox(0.68, 0.34, 0.25, 0xffffff, 0, 1.38, -0.28));
  group.add(createBox(0.76, 0.18, 0.7, 0xffffff, 0, 1.9, 0));
  group.add(createBox(0.62, 0.45, 0.6, 0xdc2626, 0, 2.2, 0));
  group.add(createBox(0.24, 0.24, 0.24, 0xffffff, 0, 2.48, 0.15));
  group.add(createBox(0.62, 0.68, 0.45, 0x92400e, 0, 0.95, 0.48));
  return group;
}

const santa = createSanta();
santa.position.set(0, 0, 5);
scene.add(santa);

// ===== 8. 아이템 획득 파티클 =====
const bursts = [];
function spawnBurst(x, y, z, color) {
  for (let i = 0; i < 12; i++) {
    const p = createBox(0.18, 0.18, 0.18, color, x, y, z, color);
    p.castShadow = false;
    scene.add(p);
    bursts.push({
      mesh: p,
      vx: (Math.random() - 0.5) * 7,
      vy: Math.random() * 6 + 2,
      vz: (Math.random() - 0.5) * 7,
      life: 0.55
    });
  }
}

// ===== 9. 장애물(커플) & 아이템(선물/별) =====
const entities = [];

function createCouple(lane) {
  const g = new THREE.Group();
  g.add(createBox(0.55, 0.9, 0.45, 0xec4899, -0.35, 0.45, 0));
  g.add(createBox(0.42, 0.42, 0.42, 0xfed7aa, -0.35, 1.12, 0));
  g.add(createBox(0.55, 0.9, 0.45, 0x3b82f6, 0.35, 0.45, 0));
  g.add(createBox(0.42, 0.42, 0.42, 0xfed7aa, 0.35, 1.12, 0));
  g.add(createBox(0.32, 0.32, 0.2, 0xef4444, 0, 1.72, 0, 0xef4444));
  g.position.set(lanePositions[lane], 0, -24);
  scene.add(g);
  return g;
}

function createGift(lane) {
  const g = new THREE.Group();
  g.add(createBox(0.75, 0.75, 0.75, 0x22c55e, 0, 0.38, 0));
  g.add(createBox(0.8, 0.16, 0.2, 0xfacc15, 0, 0.78, 0, 0xfacc15));
  g.add(createBox(0.2, 0.16, 0.8, 0xfacc15, 0, 0.78, 0, 0xfacc15));
  g.position.set(lanePositions[lane], 0, -24);
  scene.add(g);
  return g;
}

function createStar(lane) {
  const g = new THREE.Group();
  g.add(createBox(0.68, 0.68, 0.68, 0xfacc15, 0, 0.75, 0, 0xfacc15));
  g.position.set(lanePositions[lane], 0, -24);
  scene.add(g);
  return g;
}

// ===== 10. 게임 상태 & 랭킹 =====
const RANKING_KEY = "santaSoloRankings";
const MAX_RANKINGS = 5;
const ADMIN_PASSWORD = "0328"; // 관리자 비밀번호

let gameState = "MENU"; // "MENU" | "PLAYING" | "GAMEOVER"
let currentLane = 1;
let targetX = 0;
let hopTimer = 0;
let score = 0;
let bestScore = Number(localStorage.getItem("santaSoloBest") || 0);
let speed = 10;
let spawnTimer = 0;
let invincibleTimer = 0;

const mainMenuEl = document.getElementById("mainMenu");
const rankingModalEl = document.getElementById("rankingModal");
const rankingListEl = document.getElementById("rankingList");
const nicknameInputEl = document.getElementById("nicknameInput");
const uiEl = document.getElementById("ui");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const statusEl = document.getElementById("status");
const gameOverEl = document.getElementById("gameOver");
const finalScoreEl = document.getElementById("finalScore");
const finalBestEl = document.getElementById("finalBest");

const startBtn = document.getElementById("startBtn");
const rankingBtn = document.getElementById("rankingBtn");
const closeRankingBtn = document.getElementById("closeRankingBtn");
const clearRankingBtn = document.getElementById("clearRankingBtn");
const restartBtn = document.getElementById("restartBtn");
const homeBtn = document.getElementById("homeBtn");

bestEl.textContent = bestScore;

function loadRankings() {
  try {
    return JSON.parse(localStorage.getItem(RANKING_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveRanking(newScore) {
  const name = nicknameInputEl.value.trim() || "솔로 산타";
  const rankings = loadRankings();
  rankings.push({ name, score: newScore, date: new Date().toLocaleDateString("ko-KR") });
  rankings.sort((a, b) => b.score - a.score);
  const top = rankings.slice(0, MAX_RANKINGS);
  localStorage.setItem(RANKING_KEY, JSON.stringify(top));
}

function renderRankings() {
  const rankings = loadRankings();
  rankingListEl.innerHTML = "";

  if (rankings.length === 0) {
    rankingListEl.innerHTML = `<li class="ranking-empty">아직 기록이 없습니다. 첫 번째 기록을 세워보세요!</li>`;
    return;
  }

  rankings.forEach((item, idx) => {
    const li = document.createElement("li");
    li.className = "ranking-item";
    const medalClass = idx === 0 ? "gold" : idx === 1 ? "silver" : idx === 2 ? "bronze" : "";
    li.innerHTML = `
      <div class="ranking-left">
        <span class="rank-num ${medalClass}">${idx + 1}</span>
        <span>${item.name}</span>
      </div>
      <span class="rank-score">${item.score}점</span>
    `;
    rankingListEl.appendChild(li);
  });
}

// ===== 11. 버튼 & 키보드 입력 =====
function startGame() {
  for (const obj of entities) scene.remove(obj.mesh);
  entities.length = 0;

  currentLane = 1;
  targetX = 0;
  santa.position.set(0, 0, 5);
  santa.rotation.set(0, 0, 0);
  santa.visible = true;
  hopTimer = 0;
  score = 0;
  speed = 10;
  spawnTimer = 0;
  invincibleTimer = 0;
  gameState = "PLAYING";

  scoreEl.textContent = "0";
  statusEl.textContent = "";
  mainMenuEl.classList.add("hidden");
  rankingModalEl.classList.add("hidden");
  gameOverEl.classList.add("hidden");
  uiEl.classList.remove("hidden");
}

function goHome() {
  gameState = "MENU";
  gameOverEl.classList.add("hidden");
  rankingModalEl.classList.add("hidden");
  uiEl.classList.add("hidden");
  mainMenuEl.classList.remove("hidden");
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);
homeBtn.addEventListener("click", goHome);

rankingBtn.addEventListener("click", () => {
  renderRankings();
  mainMenuEl.classList.add("hidden");
  rankingModalEl.classList.remove("hidden");
});

closeRankingBtn.addEventListener("click", () => {
  rankingModalEl.classList.add("hidden");
  mainMenuEl.classList.remove("hidden");
});

clearRankingBtn.addEventListener("click", () => {
  const inputPw = prompt("관리자 비밀번호를 입력하세요:");

  if (inputPw === null) return;

  if (inputPw === ADMIN_PASSWORD) {
    if (confirm("정말 모든 랭킹 기록을 초기화할까요?")) {
      localStorage.removeItem(RANKING_KEY);
      renderRankings();
      alert("랭킹이 초기화되었습니다.");
    }
  } else {
    alert("비밀번호가 일치하지 않습니다. 관리자만 초기화할 수 있습니다.");
  }
});

window.addEventListener("keydown", (e) => {
  if (gameState === "GAMEOVER") {
    if (e.key === "r" || e.key === "R") startGame();
    return;
  }
  if (gameState !== "PLAYING") return;

  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
    if (currentLane > 0) {
      currentLane--;
      targetX = lanePositions[currentLane];
      hopTimer = 1;
    }
  } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
    if (currentLane < 2) {
      currentLane++;
      targetX = lanePositions[currentLane];
      hopTimer = 1;
    }
  }
});

function endGame() {
  gameState = "GAMEOVER";
  const finalScore = Math.floor(score);
  saveRanking(finalScore);

  if (finalScore > bestScore) {
    bestScore = finalScore;
    localStorage.setItem("santaSoloBest", bestScore);
    bestEl.textContent = bestScore;
  }
  finalScoreEl.textContent = finalScore;
  finalBestEl.textContent = bestScore;
  gameOverEl.classList.remove("hidden");
}

function spawnWave() {
  const roll = Math.random();
  const lane = Math.floor(Math.random() * 3);
  if (roll < 0.62) {
    entities.push({ type: "couple", lane, mesh: createCouple(lane) });
  } else if (roll < 0.9) {
    entities.push({ type: "gift", lane, mesh: createGift(lane) });
  } else {
    entities.push({ type: "star", lane, mesh: createStar(lane) });
  }
}

// ===== 12. 게임 루프 =====
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  const snowArr = snowGeo.attributes.position.array;
  for (let i = 0; i < snowCount; i++) {
    snowArr[i * 3 + 1] -= (gameState === "PLAYING" ? 3.2 : 1.5) * dt;
    snowArr[i * 3 + 2] += (gameState === "PLAYING" ? 3.0 : 0.5) * dt;
    if (snowArr[i * 3 + 1] < 0) snowArr[i * 3 + 1] = 18;
    if (snowArr[i * 3 + 2] > 22) snowArr[i * 3 + 2] = -22;
  }
  snowGeo.attributes.position.needsUpdate = true;

  for (let i = 0; i < treeLights.length; i++) {
    const pulse = 0.55 + Math.sin(now * 0.005 + i * 1.4) * 0.45;
    treeLights[i].material.emissiveIntensity = pulse * 1.4;
  }

  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.life -= dt;
    b.mesh.position.x += b.vx * dt;
    b.mesh.position.y += b.vy * dt;
    b.mesh.position.z += b.vz * dt;
    b.vy -= 14 * dt;
    b.mesh.scale.setScalar(Math.max(0.01, b.life * 1.8));
    if (b.life <= 0) {
      scene.remove(b.mesh);
      bursts.splice(i, 1);
    }
  }

  if (gameState === "MENU") {
    santa.position.y = Math.abs(Math.sin(now * 0.006)) * 0.14;
    santa.rotation.z = Math.sin(now * 0.004) * 0.05;
  }

  if (gameState === "PLAYING") {
    const currentSpeed = invincibleTimer > 0 ? speed * 1.45 : speed;
    score += dt * 10;
    speed = Math.min(22, 10 + score * 0.015);
    scoreEl.textContent = Math.floor(score);

    if (invincibleTimer > 0) {
      invincibleTimer -= dt;
      santa.visible = Math.floor(now / 80) % 2 === 0;
      santaLight.intensity = 3.5;
      statusEl.textContent = `무적 부스터! ${invincibleTimer.toFixed(1)}초`;
    } else {
      santa.visible = true;
      santaLight.intensity = 1.2;
      statusEl.textContent = "";
    }

    santa.position.x += (targetX - santa.position.x) * Math.min(1, dt * 16);
    santa.rotation.z = (targetX - santa.position.x) * -0.18 + Math.sin(now * 0.015) * 0.08;
    if (hopTimer > 0) {
      hopTimer = Math.max(0, hopTimer - dt * 5.5);
      santa.position.y = Math.sin(hopTimer * Math.PI) * 0.78;
    } else {
      santa.position.y = Math.abs(Math.sin(now * 0.014)) * 0.16;
    }
    santaLight.position.set(santa.position.x, santa.position.y + 2, santa.position.z);

    for (const line of laneLines) {
      line.position.z += currentSpeed * dt;
      if (line.position.z > 26) line.position.z -= 52;
    }
    for (const curb of curbs) {
      curb.position.z += currentSpeed * dt;
      if (curb.position.z > 26) curb.position.z -= 52;
    }
    for (const tree of trees) {
      tree.position.z += currentSpeed * dt;
      if (tree.position.z > 26) tree.position.z -= 54;
    }

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnWave();
      spawnTimer = Math.max(0.55, 1.25 - score * 0.0012);
    }

    for (let i = entities.length - 1; i >= 0; i--) {
      const item = entities[i];
      item.mesh.position.z += currentSpeed * dt;

      if (item.type === "gift" || item.type === "star") {
        item.mesh.rotation.y += dt * 3.5;
        item.mesh.position.y = Math.sin(now * 0.008 + i) * 0.15;
      }

      const dz = Math.abs(item.mesh.position.z - santa.position.z);
      const dx = Math.abs(item.mesh.position.x - santa.position.x);

      if (dz < 1.0 && dx < 0.9) {
        if (item.type === "couple") {
          if (invincibleTimer <= 0) {
            spawnBurst(santa.position.x, 1, santa.position.z, 0xef4444);
            endGame();
            break;
          } else {
            spawnBurst(item.mesh.position.x, 1, item.mesh.position.z, 0xfacc15);
            scene.remove(item.mesh);
            entities.splice(i, 1);
            score += 20;
            continue;
          }
        } else if (item.type === "gift") {
          spawnBurst(item.mesh.position.x, 0.8, item.mesh.position.z, 0x4ade80);
          score += 50;
          scene.remove(item.mesh);
          entities.splice(i, 1);
          continue;
        } else if (item.type === "star") {
          spawnBurst(item.mesh.position.x, 1, item.mesh.position.z, 0xfacc15);
          invincibleTimer = 5;
          scene.remove(item.mesh);
          entities.splice(i, 1);
          continue;
        }
      }

      if (item.mesh.position.z > 18) {
        scene.remove(item.mesh);
        entities.splice(i, 1);
      }
    }
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

window.addEventListener("resize", () => {
  const newAspect = window.innerWidth / window.innerHeight;
  camera.left = -viewSize * newAspect;
  camera.right = viewSize * newAspect;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
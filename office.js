const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000); 

const camera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(8, 3, 6.5);
camera.lookAt(-1, 1, -3);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

function createCarpetTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    
    context.fillStyle = '#42161fff'; 
    context.fillRect(0, 0, 256, 256);
    
    for (let i = 0; i < 2000; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const alpha = Math.random() * 0.3;
        
        context.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        context.fillRect(x, y, 1, 1);
    }
    
    return new THREE.CanvasTexture(canvas);
}

function createWoodTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    
    context.fillStyle = '#b3a5a0ff';
    context.fillRect(0, 0, 256, 256);
    
    for (let i = 0; i < 30; i++) {
        context.strokeStyle = `rgba(139, 125, 123, ${Math.random() * 0.5 + 0.3})`;
        context.lineWidth = Math.random() * 2 + 1;
        context.beginPath();
        context.moveTo(Math.random() * 256, 0);
        context.bezierCurveTo(
            Math.random() * 256, Math.random() * 256,
            Math.random() * 256, Math.random() * 256,
            Math.random() * 256, 256
        );
        context.stroke();
    }
    
    return new THREE.CanvasTexture(canvas);
}

function createFabricTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    
    context.fillStyle = '#1b1818ff';
    context.fillRect(0, 0, 256, 256);

    for (let x = 0; x < 256; x += 8) {
        for (let y = 0; y < 256; y += 8) {
            context.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
            context.fillRect(x, y, 4, 4);
        }
    }
    
    return new THREE.CanvasTexture(canvas);
}

function createWindowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    context.fillStyle = '#9caaafff';
    context.fillRect(0, 0, 256, 256);
    
    return new THREE.CanvasTexture(canvas);
}

function createLights() {
    // window light
    const directionalLight = new THREE.DirectionalLight(0xfff4e6, 0.5);
    directionalLight.position.set(0, 5, -10); // Coming through the window
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // lamp light
    const deskLamp = new THREE.PointLight(0xfff4cc, 0.7, 10);
    deskLamp.position.set(2, 3, 0);
    deskLamp.castShadow = true;
    scene.add(deskLamp);

    // ceiling light
    const ceilingLight = new THREE.SpotLight(0xffffff, 0.5, 15, Math.PI / 4, 0.5);
    ceilingLight.position.set(0, 8, 0);
    ceilingLight.castShadow = true;
    scene.add(ceilingLight);

    // ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 1);
    scene.add(ambientLight);
}

function createOffice() {
    const woodTexture = createWoodTexture();
    woodTexture.wrapS = woodTexture.wrapT = THREE.RepeatWrapping;
    woodTexture.repeat.set(2, 2);

    const carpetTexture = createCarpetTexture();
    carpetTexture.wrapS = carpetTexture.wrapT = THREE.RepeatWrapping;
    carpetTexture.repeat.set(4, 4);

    const windowTexture = createWindowTexture();

    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(15, 15),
        new THREE.MeshStandardMaterial({ 
            map: carpetTexture,
            roughness: 0.9
        })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const wallGroup = new THREE.Group();

    // back wall
    const wallCenter = new THREE.Mesh(
        new THREE.PlaneGeometry(15, 8),
        new THREE.MeshStandardMaterial({ 
            map: woodTexture,
            roughness: 0.7
        })
    );
    wallCenter.position.set(0, 4, -7.5);
    wallCenter.receiveShadow = true;
    wallGroup.add(wallCenter);

    // window frame
    const windowFrame = new THREE.Mesh(
        new THREE.BoxGeometry(4, 5, 0.3),
        new THREE.MeshStandardMaterial({ 
            color: 0xffffff,
            roughness: 0.4
        })
    );
    windowFrame.position.set(0, 4, -7.4);
    windowFrame.receiveShadow = true;
    wallGroup.add(windowFrame);

    // window glass
    const windowGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(3.5, 4.5),
        new THREE.MeshPhysicalMaterial({
            color: 0x88ccff,
            transmission: 0.9,
            transparent: true,
            opacity: 0.3,
            roughness: 0,
            metalness: 0.1
        })
    );
    windowGlass.position.set(0, 4, -7.2);
    windowGlass.receiveShadow = true;
    wallGroup.add(windowGlass);

    const windowView = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 4.4),
        new THREE.MeshBasicMaterial({
            map: windowTexture
        })
    );
    windowView.position.set(0, 4, -7.1);
    wallGroup.add(windowView);

    scene.add(wallGroup);

    // left wall
    const leftWall = new THREE.Mesh(
        new THREE.PlaneGeometry(15, 8),
        new THREE.MeshStandardMaterial({ 
            color: 0x1c0c11,
            roughness: 0.8
        })
    );
    leftWall.position.x = -7.5;
    leftWall.position.y = 4;
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    scene.add(leftWall);

}

function createFurniture() {
    const fabricTexture = createFabricTexture();

    // desk
    const desk = new THREE.Mesh(
        new THREE.BoxGeometry(6, 0.1, 3),
        new THREE.MeshStandardMaterial({
            color: 0x1c120d,
            roughness: 0.6,
            metalness: 0.1
        })
    );
    desk.position.set(0, 1, -3);
    desk.castShadow = true;
    desk.receiveShadow = true;
    scene.add(desk);

    // desk legs
    const legGeometry = new THREE.BoxGeometry(0.1, 1, 0.1);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x1c120d });
    
    [[-2, 0.5, -4], [-2.9, 0.5, -2], [2.9, 0.5, -4], [2.9, 0.5, -2]].forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, legMaterial);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        scene.add(leg);
    });

    // chair
    const chairBase = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.1, 1.5),
        new THREE.MeshStandardMaterial({
            color: 0x333333
        })
    );
    chairBase.position.set(-2, 0.8, 1);
    chairBase.castShadow = true;
    scene.add(chairBase);

    const chairSeat = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.5, 1.5),
        new THREE.MeshLambertMaterial({
            map: fabricTexture
        })
    );
    chairSeat.position.set(-2, 0.5, 1);
    chairSeat.castShadow = true;
    scene.add(chairSeat);

    const chairBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 2, 1.5),
        new THREE.MeshLambertMaterial({
            map: fabricTexture
        })
    );
    chairBack.position.set(-3, 1.2, 1);
    chairBack.castShadow = true;
    scene.add(chairBack);

    // monitor
    const monitorStand = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.1, 0.8),
        new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.4
        })
    );
    monitorStand.position.set(0, 1.2, -3);
    monitorStand.castShadow = true;
    scene.add(monitorStand);

    const monitor = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.8, 0.05),
        new THREE.MeshPhysicalMaterial({
            color: 0x000011,
            transmission: 0.1,
            transparent: true,
            opacity: 0.9,
            roughness: 0.1,
            metalness: 0.8
        })
    );
    monitor.position.set(0, 2, -3);
    monitor.castShadow = true;
    scene.add(monitor);

    // lamp
    const lampBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16),
        new THREE.MeshStandardMaterial({ color: 0xa36d3e })
    );
    lampBase.position.set(2, 1.1, -3);
    scene.add(lampBase);

    const lampStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.8, 16),
        new THREE.MeshStandardMaterial({ color: 0xa36d3e })
    );
    lampStem.position.set(2, 1.5, -3);
    scene.add(lampStem);

    const lampShade = new THREE.Mesh(
        new THREE.ConeGeometry(0.4, 0.3, 16),
        new THREE.MeshStandardMaterial({ 
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        })
    );
    lampShade.position.set(2, 1.8, -3);
    lampShade.rotation.x = Math.PI;
    scene.add(lampShade);

    return [chairSeat, monitor];
}

function init() {
    createLights();
    createOffice();
    const furniture = createFurniture();

    function animate() {
        requestAnimationFrame(animate);

        furniture[0].rotation.y = Math.sin(Date.now() * 0.002) * 0.1;

        renderer.render(scene, camera);
    }

    animate();
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

init();
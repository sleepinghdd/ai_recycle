// 전역 변수
let model;
let videoElement;
let isWebcamRunning = false;
let predictionLoop;

// 클래스 레이블 (metadata.json에서 가져온 순서)
const CLASS_LABELS = ['유리', '금속', '배터리', '플라스틱', '종이'];

// 모델 경로 설정
const MODEL_URL = './model.json';

// 재활용 안내 정보
const recyclingGuides = {
    '유리': {
        icon: '🍾',
        guide: '유리병은 깨끗이 씻어서 배출해주세요. 병뚜껑은 분리해서 버려야 합니다. 깨진 유리는 신문지에 싸서 종량제 봉투에 배출해주세요.'
    },
    '금속': {
        icon: '🥫',
        guide: '캔류는 내용물을 비우고 물로 헹군 후 배출해주세요. 음료수 캔은 가능하면 압축해서 배출하면 좋습니다.'
    },
    '배터리': {
        icon: '🔋',
        guide: '배터리는 일반 쓰레기와 분리해서 배출해야 합니다. 주민센터나 대형마트의 배터리 수거함을 이용해주세요. 충전지는 충전지 전용 수거함에 배출해주세요.'
    },
    '플라스틱': {
        icon: '🧴',
        guide: '플라스틱은 내용물을 비우고 물로 헹궈서 배출해주세요. 라벨을 제거하고, 뚜껑은 분리해서 버려야 합니다. PET병은 찌그러뜨려서 배출하면 부피를 줄일 수 있습니다.'
    },
    '종이': {
        icon: '📄',
        guide: '종이류는 비닐 코팅이나 스프링 등을 제거하고 배출해주세요. 물에 젖거나 기름때가 묻은 종이는 재활용이 안 되니 일반 쓰레기로 버려주세요.'
    }
};

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', async () => {
    await loadModel();
    setupEventListeners();
});

// 모델 로드
async function loadModel() {
    try {
        model = await tf.loadLayersModel(MODEL_URL);
        console.log('모델이 성공적으로 로드되었습니다.');
        
        // 로딩 화면 숨기기
        const loadingScreen = document.getElementById('loading-screen');
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
        }, 500);
        
    } catch (error) {
        console.error('모델 로드 실패:', error);
        alert('모델을 불러오는데 실패했습니다. 네트워크 연결과 model.json 파일을 확인해주세요.');
    }
}

// 이벤트 리스너 설정
function setupEventListeners() {
    // 탭 전환
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const mode = button.dataset.mode;
            switchMode(mode);
        });
    });

    // 웹캠 컨트롤
    document.getElementById('start-webcam').addEventListener('click', startWebcam);
    document.getElementById('stop-webcam').addEventListener('click', stopWebcam);

    // 파일 업로드
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');

    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);

    // 드래그 앤 드롭
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });
}

// 모드 전환
function switchMode(mode) {
    // 웹캠 중지
    if (isWebcamRunning) {
        stopWebcam();
    }

    // 탭 활성화
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
        }
    });

    // 모드 표시
    document.querySelectorAll('.input-mode').forEach(modeDiv => {
        modeDiv.classList.remove('active');
    });
    document.getElementById(`${mode}-mode`).classList.add('active');

    // 결과 초기화
    document.getElementById('results-section').style.display = 'none';
}

// 웹캠 시작
async function startWebcam() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 640, height: 480, facingMode: 'environment' } 
        });
        
        videoElement = document.getElementById('webcam');
        videoElement.srcObject = stream;
        await videoElement.play();

        document.getElementById('start-webcam').style.display = 'none';
        document.getElementById('stop-webcam').style.display = 'inline-block';

        isWebcamRunning = true;
        predictWebcam();
    } catch (error) {
        console.error('웹캠 시작 실패:', error);
        alert('웹캠에 접근할 수 없습니다. 브라우저 설정에서 카메라 권한을 허용해주세요.');
    }
}

// 웹캠 중지
function stopWebcam() {
    if (videoElement && videoElement.srcObject) {
        const tracks = videoElement.srcObject.getTracks();
        tracks.forEach(track => track.stop());
        videoElement.srcObject = null;
    }
    if (predictionLoop) {
        clearTimeout(predictionLoop);
    }
    isWebcamRunning = false;
    document.getElementById('start-webcam').style.display = 'inline-block';
    document.getElementById('stop-webcam').style.display = 'none';
}

// 웹캠 예측 루프
async function predictWebcam() {
    if (!isWebcamRunning || !videoElement) return;

    const predictions = await predictImage(videoElement);
    displayPredictions(predictions);

    predictionLoop = setTimeout(predictWebcam, 500); // 0.5초마다 예측
}

// 이미지 예측 (웹캠 또는 업로드된 이미지)
async function predictImage(imageElement) {
    // 이미지를 224x224로 리사이즈하고 정규화
    return tf.tidy(() => {
        const tensor = tf.browser.fromPixels(imageElement)
            .resizeNearestNeighbor([224, 224])
            .toFloat()
            .div(255.0)
            .expandDims(0);
        
        const predictions = model.predict(tensor);
        const probabilities = predictions.dataSync();
        
        // 결과를 Teachable Machine 형식으로 변환
        return CLASS_LABELS.map((className, index) => ({
            className,
            probability: probabilities[index]
        }));
    });
}

// 파일 선택 처리
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        handleFile(file);
    }
}

// 파일 처리 및 예측
async function handleFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('이미지 파일만 업로드할 수 있습니다.');
        return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
        const img = document.getElementById('uploaded-image');
        img.src = e.target.result;
        img.style.display = 'block';

        // 이미지가 로드될 때까지 대기
        await new Promise(resolve => {
            img.onload = resolve;
        });

        // 예측 실행
        const predictions = await predictImage(img);
        displayPredictions(predictions);
    };
    reader.readAsDataURL(file);
}

// 예측 결과 표시
function displayPredictions(predictions) {
    // 확률순으로 정렬
    const sorted = predictions.sort((a, b) => b.probability - a.probability);
    const topPrediction = sorted[0];

    // 결과 섹션 표시
    document.getElementById('results-section').style.display = 'block';

    // 신뢰도 경고 확인 (최고 확률이 50% 미만)
    const warningBox = document.getElementById('confidence-warning');
    if (topPrediction.probability < 0.5) {
        warningBox.style.display = 'block';
    } else {
        warningBox.style.display = 'none';
    }

    // 최상위 예측 표시
    const className = topPrediction.className;
    const confidence = (topPrediction.probability * 100).toFixed(1);
    
    document.getElementById('top-class').textContent = className;
    document.getElementById('top-confidence').textContent = `신뢰도: ${confidence}%`;
    
    // 아이콘 표시
    const guide = recyclingGuides[className];
    if (guide) {
        document.querySelector('.prediction-icon').textContent = guide.icon;
    }

    // 재활용 안내 표시
    if (guide) {
        document.getElementById('recycling-guide').textContent = guide.guide;
    } else {
        document.getElementById('recycling-guide').textContent = '재활용 안내 정보를 준비 중입니다.';
    }

    // 전체 예측 확률 표시
    const allPredictionsDiv = document.getElementById('all-predictions');
    allPredictionsDiv.innerHTML = '';

    sorted.forEach(pred => {
        const percentage = (pred.probability * 100).toFixed(1);
        const item = document.createElement('div');
        item.className = 'prediction-item';
        item.innerHTML = `
            <div class="prediction-label">
                <span class="prediction-class">${pred.className}</span>
                <span class="prediction-percentage">${percentage}%</span>
            </div>
            <div class="prediction-bar">
                <div class="prediction-bar-fill" style="width: ${percentage}%"></div>
            </div>
        `;
        allPredictionsDiv.appendChild(item);
    });
}

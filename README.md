# ♻️ 재활용 쓰레기 분류 AI

Google Teachable Machine으로 학습한 AI 모델을 활용하여 재활용 쓰레기를 자동으로 분류하는 웹 애플리케이션입니다.

## 🎯 주요 기능

- **웹캠 실시간 분류**: 웹캠으로 물체를 비추면 실시간으로 분류
- **이미지 파일 업로드**: 저장된 이미지를 업로드하여 분류
- **5가지 카테고리 지원**: 유리, 금속, 배터리, 플라스틱, 종이
- **분류 확률 표시**: 각 카테고리별 확률을 시각적으로 표시
- **재활용 안내**: 분류된 품목의 올바른 재활용 방법 안내
- **신뢰도 경고**: 분류 신뢰도가 낮을 때 사용자에게 알림
- **반응형 디자인**: 모바일, 태블릿, 데스크톱 모두 지원

## 🚀 GitHub Pages 배포 방법

### 1. Teachable Machine 모델 준비

현재 프로젝트에는 `keras_model.h5` 파일이 있지만, 웹에서 사용하려면 JavaScript 모델로 변환이 필요합니다.

**방법 1: Teachable Machine에서 직접 내보내기** (권장)
1. [Teachable Machine](https://teachablemachine.withgoogle.com/)에 접속
2. 기존 프로젝트를 불러오거나 새로 학습
3. 모델 내보내기 → "Tensorflow.js" 선택
4. "Download my model" 클릭
5. 다운로드한 `model.json`, `weights.bin`, `metadata.json` 파일을 프로젝트 폴더에 복사

**방법 2: 기존 Keras 모델 변환**
```bash
pip install tensorflowjs
tensorflowjs_converter --input_format=keras keras_model.h5 ./
```

### 2. GitHub Repository 생성

1. GitHub에 새 repository 생성
2. Repository 이름: `recycling-classifier` (또는 원하는 이름)
3. Public으로 설정

### 3. 파일 업로드

프로젝트 폴더의 모든 파일을 GitHub에 업로드:

```bash
git init
git add .
git commit -m "Initial commit: 재활용 분류 AI 웹사이트"
git branch -M main
git remote add origin https://github.com/your-username/recycling-classifier.git
git push -u origin main
```

### 4. GitHub Pages 활성화

1. Repository의 Settings → Pages 메뉴로 이동
2. Source를 "Deploy from a branch" 선택
3. Branch를 "main"으로 선택, 폴더는 "/ (root)" 선택
4. Save 클릭
5. 몇 분 후 `https://your-username.github.io/recycling-classifier/` 에서 접속 가능

## 📋 필요한 파일 구조

```
프로젝트 폴더/
├── index.html          # 메인 HTML 파일
├── style.css           # 스타일시트
├── script.js           # JavaScript 로직
├── model.json          # Teachable Machine 모델 (필수!)
├── weights.bin         # 모델 가중치 (필수!)
├── metadata.json       # 모델 메타데이터 (필수!)
├── labels.txt          # 클래스 레이블 (참고용)
└── README.md           # 이 파일
```

⚠️ **중요**: `model.json`, `weights.bin`, `metadata.json` 파일이 반드시 필요합니다!

## 🔧 로컬에서 테스트하기

### 방법 1: VS Code Live Server 사용 (권장)
1. VS Code에서 Live Server 확장 설치
2. `index.html`에서 우클릭 → "Open with Live Server"

### 방법 2: Python HTTP 서버
```bash
# Python 3
python -m http.server 8000

# 브라우저에서 http://localhost:8000 접속
```

### 방법 3: Node.js http-server
```bash
npx http-server
```

⚠️ **주의**: 파일 직접 열기(file://)로는 웹캠과 모델 로딩이 작동하지 않습니다. 반드시 로컬 서버를 사용하세요!

## 🎨 커스터마이징

### 색상 테마 변경
`style.css`에서 색상 변경:
```css
/* 메인 그라데이션 */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* 포인트 컬러 (녹색) */
color: #48bb78;
```

### 신뢰도 임계값 조정
`script.js`에서 경고 표시 기준 변경:
```javascript
if (topPrediction.probability < 0.5) {  // 0.5 = 50%
    warningBox.style.display = 'block';
}
```

### 재활용 안내 수정
`script.js`의 `recyclingGuides` 객체에서 내용 수정

## 🐛 문제 해결

### 모델을 불러올 수 없습니다
- `model.json` 파일이 프로젝트 루트에 있는지 확인
- 브라우저 콘솔(F12)에서 오류 메시지 확인
- HTTPS 환경에서 실행 중인지 확인 (GitHub Pages는 자동 HTTPS)

### 웹캠에 접근할 수 없습니다
- 브라우저에서 카메라 권한이 허용되었는지 확인
- HTTPS 연결인지 확인 (localhost는 HTTP도 가능)
- 다른 프로그램이 웹캠을 사용 중인지 확인

### 이미지 업로드가 작동하지 않습니다
- 이미지 파일 형식 확인 (JPG, PNG 권장)
- 브라우저 콘솔에서 오류 확인

## 📱 지원 브라우저

- ✅ Chrome/Edge (권장)
- ✅ Firefox
- ✅ Safari (iOS 11+)
- ❌ Internet Explorer (지원하지 않음)

## 📄 라이선스

이 프로젝트는 교육 목적으로 자유롭게 사용 가능합니다.

## 🙏 기술 스택

- [Teachable Machine](https://teachablemachine.withgoogle.com/) - AI 모델 학습
- [TensorFlow.js](https://www.tensorflow.org/js) - 브라우저 내 AI 실행
- Pure HTML/CSS/JavaScript - 별도 프레임워크 없음

---

Made with ♻️ for a better environment

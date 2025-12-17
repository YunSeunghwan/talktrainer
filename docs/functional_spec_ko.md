# 기능 정의서 (Functional Specification)

## 1. 시스템 구조도 (Architecture)
*   **Frontend**: Next.js 14 (App Router), React, TailwindCSS, Zustand.
*   **AI Engine**: OpenAI API (GPT-4o) / Google Gemini API (1.5 Flash).
*   **Storage**: Browser LocalStorage (API Key, Persona State).

## 2. 메뉴 구조 (IA)
1.  **Home (/)**: 메인 랜딩, 대화 시작 버튼, 페르소나 요약 정보.
2.  **Settings (Modal)**: API Key 관리 (OpenAI/Gemini).
3.  **Persona Builder (/persona)**: AI 파트너 상세 설정.
4.  **Chat Room (/chat)**: 대화 인터페이스, 분석/팁 팝업.

## 3. 상세 기능 명세 (Feature Specs)

### F1. API 키 관리 (Bring Your Own Key)
*   **화면**: `SettingsModal`
*   **입력**: Provider 선택(탭), API Key 텍스트 필드.
*   **데이터 검증**:
    *   입력값의 공백 제거 (`trim`).
    *   Gemini Key는 `AIza`로 시작하는 포맷 (예: `AIzaSyDPXEc9PQ7OzU3772FDdVWptSWhr7uk5p8`).
*   **로직**:
    *   입력된 키로 1회 `validateKey` 호출 (더미 요청).
    *   성공 시 `localStorage`의 `apiKeys` 객체에 저장.
    *   실패 시 에러 메시지(Invalid Key) 출력.
*   **예외처리**: 키가 없는 상태로 기능 접근 시 모달 강제 팝업.

### F2. 페르소나 빌더 (Persona Engine)
*   **화면**: `/persona`
*   **설정 항목**:
    *   `Name`: 텍스트 (기본: Ji-min).
    *   `Age`: 슬라이더 (18-100).
    *   `Gender`: 선택 (Male/Female).
    *   `MBTI`: 16가지 유형 선택.
    *   `Egen/Teto`: 관계 유형 (Egen: 자기중심/매력, Teto: 관계중심/배려).
    *   `Big-5 Openness`: 슬라이더 (1-10).
*   **출력**: 설정값은 `simulation.ts`를 거쳐 동적 시스템 프롬프트로 변환됨.

### F3. 대화 인터페이스 (Chat UI)
*   **화면**: `/chat`
*   **구성요소**:
    *   **Header**: 상대방 이름, MBTI 표시, [Tips], [Analyze] 버튼.
    *   **Message List**: 말풍선 UI (User: 우측 Blue, AI: 좌측 Grey).
    *   **Input Area**: 텍스트 입력, 전송 버튼.
*   **프로세스**:
    1.  페이지 진입 시 `generateSystemPrompt`로 초기 시스템 메시지 설정.
    2.  사용자 입력 -> 화면 표시 -> `AiService.getAiCompletion` 호출.
    3.  응답 수신 -> 화면 표시.

### F4. 대화 분석 (Analysis)
*   **Trigger**: 상단 'Analyze' 버튼 클릭.
*   **Input**: 최근 대화 10턴.
*   **AI Prompt**: "공감, 질문, 흐름을 기준으로 평가하고 점수, 피드백, 개선된 답변을 JSON으로 반환하라."
*   **Output**: 점수(숫자), 피드백(텍스트), Better Response(텍스트)를 모달에 표시.

### F5. 트렌드 팁 (Trend Tips)
*   **Trigger**: 상단 'Tips' 버튼 클릭.
*   **Input**: 페르소나의 나이, 성별.
*   **AI Prompt**: "한국의 {나이}세 {성별}이 좋아할만한 최신 트렌드/대화주제 3가지를 JSON으로 반환하라."
*   **Output**: 3가지 토픽 리스트를 모달에 표시.

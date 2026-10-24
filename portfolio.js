/* developerFolio용 src/portfolio.js — 최순재 이력서 내용 초안
 *
 * 사용법: 원본 템플릿의 src/portfolio.js를 열어 상수 이름과 구조를 비교한 뒤,
 * 이 파일의 내용을 덮어쓰거나 필요한 항목만 옮기세요.
 * (템플릿 버전에 따라 일부 필드 이름이 다를 수 있습니다.)
 */
import emoji from "react-easy-emoji";

// 메인 화면 일러스트 애니메이션 사용 여부
const illustration = {
  animated: true
};

// 첫 화면 인사말
const greeting = {
  username: "최순재",
  title: "안녕하세요, 최순재입니다",
  subTitle: emoji(
    "게임·IT 서비스의 품질과 운영을 13년 넘게 맡아온 QA · 프로젝트 관리 담당자입니다. 🧪"
  ),
  // 이력서 PDF를 public 폴더에 resume.pdf로 올린 뒤 아래 주소를 맞추세요.
  resumeLink: "https://chvk12.github.io/resume.pdf",
  displayGreeting: true
};

// 소셜 링크 (빈 문자열은 표시되지 않습니다)
const socialMediaLinks = {
  github: "https://github.com/chvk12",
  linkedin: "",
  gmail: "chvk12@gmail.com",
  gitlab: "",
  facebook: "",
  medium: "",
  stackoverflow: "",
  instagram: "",
  display: true
};

// 스킬 섹션
const skillsSection = {
  title: "할 수 있는 일",
  subTitle: "테스트 설계부터 이슈 관리, 빌드 운영, 문서화까지 QA 프로세스 전반을 다룹니다",
  skills: [
    emoji("⚡ 프로젝트 초기부터 참여해 테스트 체계와 문서 표준을 처음부터 구축"),
    emoji("⚡ 업데이트 일정 파악, 테스트 리소스 배분, 테스트 케이스 작성, JIRA 이슈 관리"),
    emoji("⚡ JIRA–Bamboo 연동 빌드·패킹 운영과 MySQL 기반 데이터 검수"),
    emoji("⚡ 개발·사업·운영팀, 외부 개발사와의 일정 조율 및 신입 교육"),
    emoji("⚡ 화면설계서, 테스트 문서, 감리 대응 문서 등 프로젝트 산출물 제작과 QA")
  ],
  // 아이콘은 Font Awesome 클래스 이름입니다. 템플릿에 맞는 버전의 이름을 사용하세요.
  softwareSkills: [
    { skillName: "Jira", fontAwesomeClassname: "fab fa-jira" },
    { skillName: "Python", fontAwesomeClassname: "fab fa-python" },
    { skillName: "Git", fontAwesomeClassname: "fab fa-git-alt" },
    { skillName: "GitHub", fontAwesomeClassname: "fab fa-github" },
    { skillName: "MySQL", fontAwesomeClassname: "fas fa-database" },
    { skillName: "Slack", fontAwesomeClassname: "fab fa-slack" }
  ],
  display: true
};

// 학력·교육
const educationInfo = {
  display: true,
  schools: [
    {
      schoolName: "경북대학교 AI융합캠퍼스 · 실무형 AI·SW 인재 육성 Lab",
      logo: "", // 로고 이미지를 쓰려면 require("./assets/images/파일명.png")
      subHeader: "대구 수성구 / (사)한국커리어혁신진흥원",
      duration: "2026년 6월 – 2026년 9월",
      desc: "QA 실무에 AI·데이터 분석 역량을 접목하기 위해 이수했습니다.",
      descBullets: [
        "Python · 머신러닝 · 웹 백엔드/프론트엔드 · LLM",
        "팀 프로젝트 기반 실무 교육 (주 5일, 오프라인 집중 과정)"
      ]
    },
    {
      schoolName: "대구대학교 (경산)",
      logo: "",
      subHeader: "정보공학과 졸업",
      duration: "2005년 3월 – 2012년 2월",
      desc: "",
      descBullets: []
    }
  ]
};

// 기술 스택 막대: 자가 평가 수치를 임의로 넣지 않기 위해 비활성화했습니다.
const techStack = {
  viewSkillBars: false,
  experience: [],
  displayCodersrank: false
};

// 경력 (최근 순)
const workExperiences = {
  display: true,
  experience: [
    {
      role: "PM 보조 (영업관리 과장)",
      company: "공간정보기술",
      // companylogo: require("./assets/images/company.png"),
      date: "2025년 11월 – 2025년 12월",
      desc: "한국부동산원 프로젝트에서 메인 PM을 보조했습니다.",
      descBullets: [
        "화면설계서, 단위·통합 테스트 문서, 매뉴얼 등 프로젝트 문서 제작 및 보완",
        "프로젝트 종료 감리 문서 제작 및 보완, 산출 웹페이지 QA",
        "사무실 내부 관리(보안문서, 출입, 인원 휴가, PC 자산) 병행"
      ]
    },
    {
      role: "검수 · 데이터 변환 (대리)",
      company: "이음기술",
      date: "2022년 1월 – 2025년 6월",
      desc: "현대자동차 내비게이션 프로젝트에서 데이터 변환·검수와 빌드 패킹을 담당했습니다.",
      descBullets: [
        "JIRA–Bamboo 연동 빌드 프로세스 운영: 커밋 정보 추출, 패킹, 결과 메일 전달",
        "MySQL 기반 비정상 데이터 탐색, 테스트 케이스 제작, 지도 이슈 보고 체계 수립",
        "이슈 전달 창구가 없던 문제를 일 1회 문서 정리·메일 전달 프로세스로 보완해 이슈 감소 확인"
      ]
    },
    {
      role: "QA 리딩 (과장, 파트장)",
      company: "넥슨네트웍스",
      date: "2012년 5월 – 2020년 9월",
      desc: "카운터스트라이크 온라인(유럽), 클로저스, 마비노기 영웅전, 도타2, 마비노기 등 여러 프로젝트의 QA를 담당했습니다.",
      descBullets: [
        "카운터스트라이크 온라인(유럽): 업데이트 일정 파악, 테스트 리소스 배분, TC 작성, JIRA 이슈 관리 총괄",
        "클로저스: 초기부터 참여해 테스트 방법·문서 표준 정립, 인력 리소스 관리, 신입 교육",
        "컴뱃암즈(유럽) 리딩 및 서비스 이관, 탱고5 플랫폼 전환 테스트, 어센던트 원 서비스 종료 대응"
      ]
    },
    {
      role: "전화상담원",
      company: "케이티씨에스",
      date: "2011년 3월 – 2011년 9월",
      desc: "KT 114 고객 상담 업무를 했습니다.",
      descBullets: []
    }
  ]
};

// 오픈소스 섹션은 QA 이력에는 맞지 않아 숨깁니다.
const openSource = {
  showGithubProfile: "false",
  display: false
};

// 주요 프로젝트 사례 (상황 · 행동 · 결과 요약)
const bigProjects = {
  title: "주요 프로젝트 사례",
  subtitle: "테스트 체계를 만들고, 프로세스를 고친 경험입니다",
  projects: [
    {
      // image: require("./assets/images/project1.png"),
      projectName: "클로저스 — 테스트 체계 구축과 리소스 관리",
      projectDesc:
        "정립된 테스트 기준이 없던 신규 프로젝트에서 기획 문서와 직접 플레이로 TC 기본 체계를 확립했습니다. 인원 역량에 맞춰 업무를 나누고 외부 개발사·내부 협력 부서와 일정을 조율했습니다.",
      footerLink: [
        { name: "QA 포트폴리오 보기", url: "https://chvk12.github.io/QA_portfolio.pdf" }
      ]
    },
    {
      // image: require("./assets/images/project2.png"),
      projectName: "카운터스트라이크 온라인(유럽) — 선행 정보를 활용한 TC 제작",
      projectDesc:
        "기획서를 받을 수 없던 상황에서 약 2주 앞서 업데이트되는 한국 라이브 서버 내역을 기반으로 TC를 만들고, 스팀 패치 전까지 버그 현황을 확인해 선제 대응했습니다.",
      footerLink: [
        { name: "QA 포트폴리오 보기", url: "https://chvk12.github.io/QA_portfolio.pdf" }
      ]
    },
    {
      // image: require("./assets/images/project3.png"),
      projectName: "현대차 내비게이션 — 이슈 전달 프로세스 개선",
      projectDesc:
        "지도 검증 중 발견한 버그를 전달할 창구가 없던 문제를, 하루 한 번 이슈를 문서로 정리해 메일로 전달하는 프로세스를 추가해 해결하고 이슈 감소를 확인했습니다.",
      footerLink: [
        { name: "상세 경력기술서 보기", url: "https://chvk12.github.io/career_detail.pdf" }
      ]
    }
  ],
  display: true
};

// 수상·자격: 해당 내용이 없으면 숨깁니다.
const achievementSection = {
  title: emoji("성과와 자격 🏆"),
  subtitle: "",
  achievementsCards: [],
  display: false
};

// 블로그, 발표, 팟캐스트, 트위터는 사용하지 않습니다.
const blogSection = {
  title: "Blogs",
  subtitle: "",
  displayMediumBlogs: "false",
  blogs: [],
  display: false
};

const talkSection = {
  title: "Talks",
  subtitle: "",
  talks: [],
  display: false
};

const podcastSection = {
  title: emoji("Podcast 🎙️"),
  subtitle: "",
  podcast: [],
  display: false
};

// 연락처 (전화번호는 공개 페이지라 넣지 않았습니다)
const contactInfo = {
  title: emoji("연락하기 ☎️"),
  subtitle: "QA · 프로젝트 관리 직무 제안은 이메일로 편하게 보내주세요.",
  number: "",
  email_address: "chvk12@gmail.com"
};

const twitterDetails = {
  userName: "",
  display: false
};

const isHireable = true;

export {
  illustration,
  greeting,
  socialMediaLinks,
  skillsSection,
  educationInfo,
  techStack,
  workExperiences,
  openSource,
  bigProjects,
  achievementSection,
  blogSection,
  talkSection,
  podcastSection,
  contactInfo,
  twitterDetails,
  isHireable
};

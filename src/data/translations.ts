import { LanguageCode } from '../types/campus';

export interface TranslationStrings {
  tagline: string;
  nav: {
    home: string;
    explore: string;
    navigate: string;
    explore3d: string;
    campusLife: string;
    profile: string;
    services: string;
    askOrbi: string;
  };
  home: {
    greetingStudent: string;
    greetingFaculty: string;
    greetingVisitor: string;
    searchPlaceholder: string;
    quickActionsTitle: string;
    findRoom: string;
    campusMap: string;
    directory: string;
    events: string;
    studentServices: string;
    askOrbi: string;
    highlightsTitle: string;
    personalTitle: string;
    savedPlaces: string;
    recentRoutes: string;
    orbiBannerTitle: string;
    orbiBannerSub: string;
    orbiCta: string;
  };
  explore: {
    title: string;
    subtitle: string;
    all: string;
    departments: string;
    academic: string;
    facilities: string;
    admin: string;
    technology: string;
    safety: string;
    verifiedLabel: string;
    verifyRequiredLabel: string;
    directions: string;
    save: string;
    saved: string;
  };
  navigate: {
    title: string;
    subtitle: string;
    fromLabel: string;
    toLabel: string;
    fastest: string;
    stepFree: string;
    liftOnly: string;
    mapView: string;
    listView: string;
    floorDirectory: string;
    routeSteps: string;
    outdoorGpsBtn: string;
    indoorDisclaimer: string;
    calculateBtn: string;
  };
  campusLife: {
    title: string;
    subtitle: string;
    eventsTab: string;
    clubsTab: string;
    questTab: string;
    register: string;
    registered: string;
    joinClub: string;
    joined: string;
    markExplored: string;
    explored: string;
  };
  profile: {
    title: string;
    subtitle: string;
    languageLabel: string;
    darkMode: string;
    accessibilityTitle: string;
    offlineTitle: string;
    replayOnboarding: string;
    resetData: string;
  };
  orbi: {
    subtitle: string;
    placeholder: string;
    welcome: string;
    offlineNotice: string;
    liveMode: string;
    localMode: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationStrings> = {
  en: {
    tagline: 'Explore. Navigate. Belong.',
    nav: {
      home: 'Home',
      explore: 'Explore',
      navigate: 'Navigate',
      explore3d: '3D Campus',
      campusLife: 'Campus Life',
      profile: 'Profile',
      services: 'Services',
      askOrbi: 'Ask ORBI',
    },
    home: {
      greetingStudent: 'Welcome back',
      greetingFaculty: 'Good day, Professor',
      greetingVisitor: 'Welcome to VPPCOEVA',
      searchPlaceholder: 'Where do you want to go? Search rooms, labs, offices, events...',
      quickActionsTitle: 'Quick Actions',
      findRoom: 'Find a Room',
      campusMap: 'Campus Map',
      directory: 'Directory',
      events: 'Events',
      studentServices: 'Student Services',
      askOrbi: 'Ask ORBI',
      highlightsTitle: 'Campus Highlights',
      personalTitle: 'Your Campus Shortcuts',
      savedPlaces: 'Saved Places',
      recentRoutes: 'Recent Routes',
      orbiBannerTitle: 'Need help finding something? Ask ORBI.',
      orbiBannerSub: 'Grounded in VPPCOEVA’s verified floor plans, departments, and campus directory.',
      orbiCta: 'Open ORBI',
    },
    explore: {
      title: 'Explore Campus',
      subtitle: 'Discover verified academic spaces, official departments, administrative offices, and student facilities.',
      all: 'All Spaces',
      departments: 'Departments',
      academic: 'Academic',
      facilities: 'Facilities',
      admin: 'Administrative',
      technology: 'Technology',
      safety: 'Safety & Transit',
      verifiedLabel: 'Blueprint Verified',
      verifyRequiredLabel: 'Requires On-Site Verification',
      directions: 'Directions',
      save: 'Save',
      saved: 'Saved',
    },
    navigate: {
      title: 'Campus Wayfinding',
      subtitle: 'Interactive 7-floor architectural blueprint and accessibility-aware indoor route planner.',
      fromLabel: 'Starting Point',
      toLabel: 'Destination',
      fastest: 'Fastest',
      stepFree: 'Step-Free',
      liftOnly: 'Lift-Accessible',
      mapView: 'Blueprint Map',
      listView: 'Floor List',
      floorDirectory: 'Floor Directory',
      routeSteps: 'Turn-by-Turn Signage',
      outdoorGpsBtn: 'Check Outdoor GPS',
      indoorDisclaimer: 'Indoor GPS cannot pinpoint exact rooms. Select your floor and nearest landmark manually.',
      calculateBtn: 'Update Route',
    },
    campusLife: {
      title: 'Campus Life',
      subtitle: 'Events, student communities, and architectural campus exploration across VPPCOEVA.',
      eventsTab: 'Events',
      clubsTab: 'Clubs & Guilds',
      questTab: 'Campus Quest',
      register: 'Register Seat',
      registered: 'Registered',
      joinClub: 'Join Community',
      joined: 'Member',
      markExplored: 'Check In (+XP)',
      explored: 'Explored',
    },
    profile: {
      title: 'Profile & Settings',
      subtitle: 'Personalize language, accessibility, offline cache, and campus preferences.',
      languageLabel: 'Interface Language',
      darkMode: 'Dark Appearance',
      accessibilityTitle: 'Accessibility & Wayfinding',
      offlineTitle: 'Offline-First Data Cache',
      replayOnboarding: 'Replay Welcome Guide',
      resetData: 'Reset Local Preferences',
    },
    orbi: {
      subtitle: 'CampusVerse AI Guide · VPPCOEVA',
      placeholder: 'Ask about rooms, lifts, library, offices, or events...',
      welcome:
        'Hello! I am ORBI, your CampusVerse guide for VPPCOEVA. Ask me to locate verified rooms, calculate step-free lift routes, explore departments, or find upcoming campus events.',
      offlineNotice: 'Offline mode active — answering from cached VPPCOEVA campus directory and local route graph.',
      liveMode: 'Gemini AI · Grounded in Campus Data',
      localMode: 'Local Directory Prototype Mode',
    },
  },
  mr: {
    tagline: 'शोधा. मार्गक्रमण करा. जोडले जा.',
    nav: {
      home: 'मुख्यपृष्ठ',
      explore: 'परिसर शोधा',
      navigate: 'मार्गदर्शन',
      explore3d: '3D परिसर',
      campusLife: 'कॅम्पस जीवन',
      profile: 'प्रोफाईल',
      services: 'विद्यार्थी सेवा',
      askOrbi: 'ORBI ला विचारा',
    },
    home: {
      greetingStudent: 'पुन्हा स्वागत आहे',
      greetingFaculty: 'नमस्कार, प्राध्यापक',
      greetingVisitor: 'VPPCOEVA मध्ये स्वागत आहे',
      searchPlaceholder: 'तुम्हाला कुठे जायचे आहे? वर्ग, प्रयोगशाळा, कार्यालय शोधा...',
      quickActionsTitle: 'त्वरित कृती',
      findRoom: 'खोली शोधा',
      campusMap: 'कॅम्पस नकाशा',
      directory: 'विभाग सूची',
      events: 'उपक्रम',
      studentServices: 'विद्यार्थी सेवा',
      askOrbi: 'ORBI ला विचारा',
      highlightsTitle: 'कॅम्पस ठळक घडामोडी',
      personalTitle: 'तुमचे आवडते मार्ग व ठिकाणे',
      savedPlaces: 'जतन केलेली ठिकाणे',
      recentRoutes: 'अलीकडील मार्ग',
      orbiBannerTitle: 'काही शोधण्यासाठी मदत हवी आहे का? ORBI ला विचारा.',
      orbiBannerSub: 'VPPCOEVA च्या प्रमाणित मजला नकाशे आणि परिसर माहितीवर आधारित.',
      orbiCta: 'ORBI उघडा',
    },
    explore: {
      title: 'परिसर माहिती',
      subtitle: 'प्रमाणित शैक्षणिक विभाग, वर्ग, प्रयोगशाळा, प्रशासन कार्यालये आणि सुविधा शोधा.',
      all: 'सर्व ठिकाणे',
      departments: 'विभाग',
      academic: 'शैक्षणिक',
      facilities: 'सुविधा',
      admin: 'प्रशासन',
      technology: 'तंत्रज्ञान',
      safety: 'सुरक्षा व वाहतूक',
      verifiedLabel: 'नकाशा प्रमाणित',
      verifyRequiredLabel: 'प्रत्यक्ष पडताळणी आवश्यक',
      directions: 'मार्ग दाखवा',
      save: 'जतन करा',
      saved: 'जतन केले',
    },
    navigate: {
      title: 'कॅम्पस मार्गदर्शक',
      subtitle: '७ मजल्यांचा संवादात्मक इमारत नकाशा आणि सुलभ मार्ग नियोजन.',
      fromLabel: 'सुरुवातीचे ठिकाण',
      toLabel: 'गंतव्य स्थान',
      fastest: 'जलद मार्ग',
      stepFree: 'पायऱ्यांशिवाय',
      liftOnly: 'लिफ्ट मार्ग',
      mapView: 'इमारत नकाशा',
      listView: 'मजला यादी',
      floorDirectory: 'मजला निर्देशिका',
      routeSteps: 'टप्प्याटप्प्याने मार्गदर्शन',
      outdoorGpsBtn: 'बाह्य GPS तपासा',
      indoorDisclaimer: 'इमारतीच्या आत GPS अचूक खोली ओळखू शकत नाही. कृपया तुमचा मजला व जवळील ठिकाण निवडा.',
      calculateBtn: 'मार्ग शोधा',
    },
    campusLife: {
      title: 'कॅम्पस जीवन',
      subtitle: 'VPPCOEVA मधील कार्यक्रम, विद्यार्थी मंडळे आणि कॅम्पस शोध मोहीम.',
      eventsTab: 'कार्यक्रम',
      clubsTab: 'मंडळे व गट',
      questTab: 'कॅम्पस क्वेस्ट',
      register: 'नोंदणी करा',
      registered: 'नोंदणीकृत',
      joinClub: 'सामील व्हा',
      joined: 'सदस्य',
      markExplored: 'भेट नोंदवा (+XP)',
      explored: 'पूर्ण झाले',
    },
    profile: {
      title: 'प्रोफाईल व सेटिंग्ज',
      subtitle: 'भाषा, सुलभता, ऑफलाईन माहिती आणि वैयक्तिक प्राधान्ये निवडा.',
      languageLabel: 'अ‍ॅप भाषा',
      darkMode: 'डार्क मोड',
      accessibilityTitle: 'सुलभता आणि मार्गक्रमण',
      offlineTitle: 'ऑफलाईन माहिती संग्रह',
      replayOnboarding: 'स्वागत मार्गदर्शक पुन्हा पहा',
      resetData: 'स्थानिक माहिती रीसेट करा',
    },
    orbi: {
      subtitle: 'CampusVerse AI मार्गदर्शक · VPPCOEVA',
      placeholder: 'ग्रंथालय, लिफ्ट, वर्ग, कार्यालये किंवा कार्यक्रमांबद्दल विचारा...',
      welcome:
        'नमस्कार! मी ORBI, तुमचा CampusVerse मार्गदर्शक. VPPCOEVA मधील प्रमाणित खोल्या, लिफ्ट मार्ग, विभाग किंवा आगामी कार्यक्रमांबद्दल मला विचारा.',
      offlineNotice: 'ऑफलाईन मोड सुरू आहे — स्थानिक VPPCOEVA निर्देशिकेतून माहिती दिली जात आहे.',
      liveMode: 'Gemini AI · प्रमाणित कॅम्पस माहिती',
      localMode: 'स्थानिक निर्देशिका प्रोटोटाइप मोड',
    },
  },
  hi: {
    tagline: 'खोजें. मार्ग जानें. जुड़ें.',
    nav: {
      home: 'होम',
      explore: 'परिसर खोजें',
      navigate: 'मार्गदर्शन',
      explore3d: '3D परिसर',
      campusLife: 'कैंपस जीवन',
      profile: 'प्रोफ़ाइल',
      services: 'छात्र सेवाएं',
      askOrbi: 'ORBI से पूछें',
    },
    home: {
      greetingStudent: 'वापसी पर स्वागत है',
      greetingFaculty: 'नमस्कार, प्राध्यापक',
      greetingVisitor: 'VPPCOEVA में स्वागत है',
      searchPlaceholder: 'आप कहाँ जाना चाहते हैं? कक्ष, प्रयोगशाला, कार्यालय खोजें...',
      quickActionsTitle: 'त्वरित कार्य',
      findRoom: 'कक्ष खोजें',
      campusMap: 'कैंपस मानचित्र',
      directory: 'विभाग सूची',
      events: 'कार्यक्रम',
      studentServices: 'छात्र सेवाएं',
      askOrbi: 'ORBI से पूछें',
      highlightsTitle: 'कैंपस की प्रमुख झलकियाँ',
      personalTitle: 'आपके सहेजे गए स्थान व मार्ग',
      savedPlaces: 'सहेजे गए स्थान',
      recentRoutes: 'हाल के मार्ग',
      orbiBannerTitle: 'कुछ खोजने में सहायता चाहिए? ORBI से पूछें।',
      orbiBannerSub: 'VPPCOEVA के सत्यापित फ्लोर प्लान और परिसर डेटा पर आधारित।',
      orbiCta: 'ORBI खोलें',
    },
    explore: {
      title: 'परिसर खोजें',
      subtitle: 'सत्यापित शैक्षणिक कक्ष, आधिकारिक विभाग, प्रशासनिक कार्यालय और सुविधाएं खोजें।',
      all: 'सभी स्थान',
      departments: 'विभाग',
      academic: 'शैक्षणिक',
      facilities: 'सुविधाएं',
      admin: 'प्रशासनिक',
      technology: 'प्रौद्योगिकी',
      safety: 'सुरक्षा व परिवहन',
      verifiedLabel: 'ब्लूप्रिंट सत्यापित',
      verifyRequiredLabel: 'स्थलीय सत्यापन आवश्यक',
      directions: 'दिशा-निर्देश',
      save: 'सहेजें',
      saved: 'सहेजा गया',
    },
    navigate: {
      title: 'कैंपस नेविगेशन',
      subtitle: '7-मंजिला वास्तुशिल्प मानचित्र और सुगम आंतरिक मार्ग योजना।',
      fromLabel: 'प्रारंभिक स्थान',
      toLabel: 'गंतव्य स्थान',
      fastest: 'सबसे तेज़',
      stepFree: 'सीढ़ी-रहित',
      liftOnly: 'लिफ्ट मार्ग',
      mapView: 'ब्लूप्रिंट मैप',
      listView: 'मंजिल सूची',
      floorDirectory: 'मंजिल निर्देशिका',
      routeSteps: 'क्रमबद्ध दिशा-निर्देश',
      outdoorGpsBtn: 'बाहरी GPS जाँचें',
      indoorDisclaimer: 'भवन के अंदर GPS सटीक कक्ष नहीं बता सकता। कृपया अपनी मंजिल और निकटतम स्थान चुनें।',
      calculateBtn: 'मार्ग अपडेट करें',
    },
    campusLife: {
      title: 'कैंपस जीवन',
      subtitle: 'VPPCOEVA के कार्यक्रम, छात्र क्लब और परिसर अन्वेषण चुनौती।',
      eventsTab: 'कार्यक्रम',
      clubsTab: 'क्लब एवं समुदाय',
      questTab: 'कैंपस क्वेस्ट',
      register: 'पंजीकरण करें',
      registered: 'पंजीकृत',
      joinClub: 'समुदाय से जुड़ें',
      joined: 'सदस्य',
      markExplored: 'चेक-इन (+XP)',
      explored: 'पूर्ण',
    },
    profile: {
      title: 'प्रोफ़ाइल और सेटिंग्स',
      subtitle: 'भाषा, सुगम्यता, ऑफ़लाइन कैश और व्यक्तिगत प्राथमिकताएं प्रबंधित करें।',
      languageLabel: 'इंटरफ़ेस भाषा',
      darkMode: 'डार्क मोड',
      accessibilityTitle: 'सुगम्यता और नेविगेशन',
      offlineTitle: 'ऑफ़लाइन डेटा संग्रह',
      replayOnboarding: 'स्वागत गाइड पुनः देखें',
      resetData: 'स्थानीय डेटा रीसेट करें',
    },
    orbi: {
      subtitle: 'CampusVerse AI मार्गदर्शक · VPPCOEVA',
      placeholder: 'पुस्तकालय, लिफ्ट, कार्यालय या कार्यक्रमों के बारे में पूछें...',
      welcome:
        'नमस्ते! मैं ORBI हूँ, VPPCOEVA का आपका CampusVerse मार्गदर्शक। सत्यापित कक्ष, लिफ्ट मार्ग, विभाग या आगामी कार्यक्रमों के बारे में पूछें।',
      offlineNotice: 'ऑफ़लाइन मोड सक्रिय — स्थानीय VPPCOEVA निर्देशिका से उत्तर दिया जा रहा है।',
      liveMode: 'Gemini AI · सत्यापित कैंपस डेटा',
      localMode: 'स्थानीय निर्देशिका प्रोटोटाइप मोड',
    },
  },
};

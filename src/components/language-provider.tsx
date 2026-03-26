
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Language = "en" | "hi" | "mr";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    hostels: "Hostels",
    messes: "Messes",
    services: "Services",
    tracker: "Tracker",
    match: "Match",
    bundles: "Bundles",
    favorites: "Favorites",
    hub: "Hub",
    listings: "Listings",
    analytics: "Analytics",
    settings: "Settings",
    overview: "Overview",
    users: "Users",
    reports: "Reports",
    become_owner: "Become an owner",
    log_out: "Log out",
    
    // Page Headers
    welcome_title: "Seamless Student Relocation Starts Here",
    welcome_desc: "Student Nest is your one-stop platform to find the perfect hostel, mess service, and even a compatible roommate.",
    find_nest_title: "Find Your New Nest",
    find_nest_desc: "Search for hostels and PGs in your desired city.",
    find_meals_title: "Find Your Daily Meals",
    find_meals_desc: "Search for mess and tiffin services near you.",
    student_dashboard_title: "Nest Tracker",
    student_dashboard_subtitle: "Active Relocation Journey",
    owner_dashboard_title: "Owner Hub",
    owner_dashboard_subtitle: "Marketplace Financials & Growth",
    admin_dashboard_title: "Admin Revenue Centre",
    admin_dashboard_subtitle: "Platform Governance & Financial Oversight",
    
    // Review Metrics
    review_metrics_title: "How was your stay?",
    cleanliness: "Cleanliness",
    accuracy: "Accuracy",
    check_in: "Check-in",
    communication: "Communication",
    location: "Location",
    value: "Value",
    submit_review: "Submit Review",
    monthly_feedback: "Monthly Feedback",
    rate_your_stay: "Rate Your Stay",

    // CTAs & Labels
    get_started: "Get Started",
    try_hosting: "Try hosting",
    hosting_title: "Earn extra income by hosting students.",
    hosting_desc: "Join the Nest Easy community. List your property and reach thousands of verified students in Nagpur.",
    guest_favourite: "Guest favourite",
    guest_favourite_summary: "One of the most loved homes on NestEase, according to guests",
    popular_nagpur: "Popular homes in Nagpur",
    help_centre: "Help Centre",
    my_tracker: "My Tracker",
    residency_status: "Residency Status",
    reviews: "Reviews",
    reserve: "Reserve"
  },
  hi: {
    // Navigation
    hostels: "हॉस्टल",
    messes: "मेस",
    services: "सेवाएं",
    tracker: "ट्रैकर",
    match: "मैच",
    bundles: "बंडल",
    favorites: "पसंदीदा",
    hub: "हब",
    listings: "लिस्टिंग",
    analytics: "एनालिटिक्स",
    settings: "सेटिंग्स",
    overview: "अवलोकन",
    users: "उपयोगकर्ता",
    reports: "रिपोर्ट",
    become_owner: "मालिक बनें",
    log_out: "लॉग आउट",

    // Page Headers
    welcome_title: "छात्र स्थानांतरण अब हुआ आसान",
    welcome_desc: "छात्र नेस्ट आपका वन-स्टॉप प्लेटफॉर्म है जहां आप हॉस्टल, मेस और रूममेट पा सकते हैं।",
    find_nest_title: "अपना नया घर खोजें",
    find_nest_desc: "अपने मनचाहे शहर में हॉस्टल और पीजी खोजें।",
    find_meals_title: "अपना दैनिक भोजन खोजें",
    find_meals_desc: "अपने पास की मेस और टिफिन सेवाओं की खोज करें।",
    student_dashboard_title: "नेस्ट ट्रैकर",
    student_dashboard_subtitle: "सक्रिय स्थानांतरण यात्रा",
    owner_dashboard_title: "मालिक हब",
    owner_dashboard_subtitle: "मार्केटप्लेस वित्तीय और विकास",
    admin_dashboard_title: "एडमिन राजस्व केंद्र",
    admin_dashboard_subtitle: "प्लेटफॉर्म गवर्नेंस और वित्तीय निरीक्षण",

    // Review Metrics
    review_metrics_title: "आपका प्रवास कैसा रहा?",
    cleanliness: "स्वच्छता",
    accuracy: "सटीकता",
    check_in: "चेक-इन",
    communication: "संचार",
    location: "स्थान",
    value: "मूल्य",
    submit_review: "समीक्षा भेजें",
    monthly_feedback: "मासिक प्रतिक्रिया",
    rate_your_stay: "अपने प्रवास को रेट करें",

    // CTAs & Labels
    get_started: "शुरू करें",
    try_hosting: "होस्टिंग आज़माएं",
    hosting_title: "छात्रों की मेजबानी करके अतिरिक्त आय कमाएं।",
    hosting_desc: "नेस्ट ईज़ी समुदाय में शामिल हों। अपनी संपत्ति सूचीबद्ध करें और नागपुर के हजारों छात्रों तक पहुँचें।",
    guest_favourite: "अतिथि पसंदीदा",
    guest_favourite_summary: "मेहमानों के अनुसार, नेस्टईज़ी पर सबसे पसंदीदा घरों में से एक",
    popular_nagpur: "नागपुर में लोकप्रिय घर",
    help_centre: "सहायता केंद्र",
    my_tracker: "मेरा ट्रैकर",
    residency_status: "रेजीडेंसी स्थिति",
    reviews: "समीक्षाएं",
    reserve: "रिजर्व"
  },
  mr: {
    // Navigation
    hostels: "वसतिगृह",
    messes: "मेस",
    services: "सेवा",
    tracker: "ट्रॅकर",
    match: "मॅच",
    bundles: "बंडल",
    favorites: "आवडते",
    hub: "हब",
    listings: "यादी",
    analytics: "एनालिटिक्स",
    settings: "सेटिंग्स",
    overview: "आढावा",
    users: "वापरकर्ते",
    reports: "रिपोर्ट",
    become_owner: "मालक बना",
    log_out: "लॉग आउट",

    // Page Headers
    welcome_title: "विद्यार्थ्यांचे स्थलांतर आता झाले सोपे",
    welcome_desc: "विद्यार्थी नेस्ट हे वसतिगृह, मेस आणि रूममेट शोधण्यासाठी तुमचे वन-स्टॉप प्लॅटफॉर्म आहे.",
    find_nest_title: "तुमचे नवीन घर शोधा",
    find_nest_desc: "तुमच्या पसंतीच्या शहरातील वसतिगृहे आणि पीजी शोधा.",
    find_meals_title: "तुमचे रोजचे जेवण शोधा",
    find_meals_desc: "तुमच्या जवळील मेस आणि टिफिन सेवा शोधा.",
    student_dashboard_title: "नेस्ट ट्रॅकर",
    student_dashboard_subtitle: "सक्रिय स्थलांतर प्रवास",
    owner_dashboard_title: "मालक हब",
    owner_dashboard_subtitle: "मार्केटप्लेस आर्थिक आणि वाढ",
    admin_dashboard_title: "अ‍ॅडमिन महसूल केंद्र",
    admin_dashboard_subtitle: "प्लॅटफॉर्म प्रशासन आणि आर्थिक देखरेख",

    // Review Metrics
    review_metrics_title: "तुमचा मुक्काम कसा होता?",
    cleanliness: "स्वच्छता",
    accuracy: "अचूकता",
    check_in: "चेक-इन",
    communication: "संवाद",
    location: "स्थान",
    value: "मूल्य",
    submit_review: "समीक्षा सबमिट करा",
    monthly_feedback: "मासिक अभिप्राय",
    rate_your_stay: "तुमच्या मुक्कामाला रेट करा",

    // CTAs & Labels
    get_started: "सुरू करा",
    try_hosting: "होस्टिंग करून पहा",
    hosting_title: "विद्यार्थ्यांना होस्ट करून अतिरिक्त उत्पन्न मिळवा.",
    hosting_desc: "नेस्ट ईझी समुदायात सामील व्हा. तुमची मालमत्ता सूचीबद्ध करा आणि नागपुरमधील हजारो विद्यार्थ्यांपर्यंत पोहोचा.",
    guest_favourite: "अतिथी आवडते",
    guest_favourite_summary: "पाहुण्यांच्या मते, नेस्टईझीवरील सर्वात आवडत्या घरांपैकी एक",
    popular_nagpur: "नागपूरमधील लोकप्रिय घरे",
    help_centre: "मदत केंद्र",
    my_tracker: "माझा ट्रॅकर",
    residency_status: "रेसिडेन्सी स्टेटस",
    reviews: "पुनरावलोकने",
    reserve: "राखून ठेवा"
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    const savedLang = localStorage.getItem("nesteasy_lang") as Language;
    if (savedLang && (savedLang === "en" || savedLang === "hi" || savedLang === "mr")) {
      setLanguage(savedLang);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("nesteasy_lang", lang);
  };

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

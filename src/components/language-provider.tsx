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
    hostel: "Hostels",
    messes: "Messes",
    services: "Services",
    become_owner: "Become an owner",
    search_placeholder: "Search laundry, movers, area...",
    popular_nagpur: "Popular homes in Nagpur",
    try_hosting: "Try hosting",
    guest_favourite: "Guest favourite",
    my_tracker: "My Tracker",
    log_out: "Log out",
    help_centre: "Help Centre",
    welcome_title: "Seamless Student Relocation Starts Here",
    welcome_desc: "Student Nest is your one-stop platform to find the perfect hostel, mess service, and even a compatible roommate.",
    hosting_title: "Earn extra income by hosting students.",
    hosting_desc: "Join the Nest Easy community. List your property and reach thousands of verified students in Nagpur.",
    get_started: "Get Started"
  },
  hi: {
    hostel: "हॉस्टल",
    messes: "मेस",
    services: "सेवाएं",
    become_owner: "मालिक बनें",
    search_placeholder: "लॉन्ड्री, मूवर्स, क्षेत्र खोजें...",
    popular_nagpur: "नागपुर में लोकप्रिय घर",
    try_hosting: "होस्टिंग आज़माएं",
    guest_favourite: "अतिथि पसंदीदा",
    my_tracker: "मेरा ट्रैकर",
    log_out: "लॉग आउट",
    help_centre: "सहायता केंद्र",
    welcome_title: "छात्र स्थानांतरण अब हुआ आसान",
    welcome_desc: "छात्र नेस्ट आपका वन-स्टॉप प्लेटफॉर्म है जहां आप हॉस्टल, मेस और रूममेट पा सकते हैं।",
    hosting_title: "छात्रों की मेजबानी करके अतिरिक्त आय कमाएं।",
    hosting_desc: "नेस्ट ईज़ी समुदाय में शामिल हों। अपनी संपत्ति को सूचीबद्ध करें और नागपुर के हजारों छात्रों तक पहुँचें।",
    get_started: "शुरू करें"
  },
  mr: {
    hostel: "वसतिगृह",
    messes: "मेस",
    services: "सेवा",
    become_owner: "मालक बना",
    search_placeholder: "लॉन्ड्री, मूव्हर्स, परिसर शोधा...",
    popular_nagpur: "नागपूरमधील लोकप्रिय घरे",
    try_hosting: "होस्टिंग करून पहा",
    guest_favourite: "अतिथी आवडते",
    my_tracker: "माझा ट्रॅकर",
    log_out: "लॉग आउट",
    help_centre: "मदत केंद्र",
    welcome_title: "विद्यार्थ्यांचे स्थलांतर आता झाले सोपे",
    welcome_desc: "विद्यार्थी नेस्ट हे वसतिगृह, मेस आणि रूममेट शोधण्यासाठी तुमचे वन-स्टॉप प्लॅटफॉर्म आहे.",
    hosting_title: "विद्यार्थ्यांना होस्ट करून अतिरिक्त उत्पन्न मिळवा.",
    hosting_desc: "नेस्ट ईझी समुदायात सामील व्हा. तुमची मालमत्ता सूचीबद्ध करा आणि नागपूरमधील हजारो विद्यार्थ्यांपर्यंत पोहोचा.",
    get_started: "सुरू करा"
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

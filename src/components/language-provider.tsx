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
    help_centre: "Help Centre"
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
    help_centre: "सहायता केंद्र"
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
    help_centre: "मदत केंद्र"
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  // Load language preference from local storage on mount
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

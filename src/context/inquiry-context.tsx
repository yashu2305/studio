"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

// Define the shape of a single inquiry
interface Inquiry {
  name: string;
  message: string;
  time: string;
  hostel: string;
}

// Define the shape of the context
interface InquiryContextType {
  inquiries: Inquiry[];
  addInquiry: (inquiry: Inquiry) => void;
}

// Default initial inquiries
const initialInquiries: Inquiry[] = [
    { name: "Rahul Singh", message: "Is the single room still available for August?", time: "2 hours ago", hostel: "Vidarbha PG" },
    { name: "Ananya Desai", message: "Do you provide a discount for a full year booking?", time: "1 day ago", hostel: "Sadar Scholars Den" }
];

// Create the context with a default value
const InquiryContext = createContext<InquiryContextType | undefined>(undefined);

// Create a provider component
export const InquiryProvider = ({ children }: { children: ReactNode }) => {
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);

  const addInquiry = (inquiry: Inquiry) => {
    setInquiries(prevInquiries => [inquiry, ...prevInquiries]);
  };

  return (
    <InquiryContext.Provider value={{ inquiries, addInquiry }}>
      {children}
    </InquiryContext.Provider>
  );
};

// Create a custom hook to use the inquiry context
export const useInquiries = () => {
  const context = useContext(InquiryContext);
  if (context === undefined) {
    throw new Error('useInquiries must be used within an InquiryProvider');
  }
  return context;
};

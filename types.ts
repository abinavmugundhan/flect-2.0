
import type { ElementType } from "react";
import type { User } from "firebase/auth";

export type UserRole = "user" | "admin";

export interface FlectUser extends User {
    role: UserRole;
}

export type DisasterType = "Flood" | "Landslide" | "Earthquake" | "Cyclone" | "Tsunami" | "Forest Fire" | "Chemical Spill";

export type DisasterStatus = "Safe" | "Warning" | "Alert";

export type Disaster = {
  id: string;
  name: DisasterType;
  status: DisasterStatus;
  description: string;
  icon: ElementType;
};

export type AlertSeverity = "Low" | "Medium" | "High";

export type Alert = {
    id: string;
    disasterType: DisasterType;
    severity: AlertSeverity;
    message: string;
    timestamp: string;
    location: string;
}

export type Education = {
    title: string;
    description: string;
    basics: string;
    image: string;
    dataAiHint: string;
};

export type SafetyAction = {
    step: number;
    action: string;
};

export type Hospital = {
    id: string;
    name: string;
    distance: string;
    phone?: string;
};

export type Article = {
    title: string;
    description: string;
    content: string;
    url: string;
    image: string;
    dataAiHint: string;
    publishedAt: string;
    source: {
        name: string;
        url: string;
    };
}

export type SignUpData = {
    name: string;
    email: string;
    password: string;
};
  
export type SignInData = {
    email: string;
    password: string;
};

export type ReliefGood = {
    id: string;
    name: string;
    price: number;
    image: string;
    dataAiHint: string;
};

export type OrderStatus = "Placed" | "Packed" | "Dispatched" | "Delivered";

export type ReliefOrder = {
    id: string;
    user: {
        name: string;
        email: string;
    },
    items: {
        id: string;
        name: string;
        quantity: number;
    }[];
    location: string;
    status: OrderStatus;
    trackingCode: string;
};

export type VolunteerStatus = 'Pending' | 'Approved' | 'Rejected';

export type VolunteerApplication = {
    id: string;
    name: string;
    contact: string;
    skills: string;
    availability: 'weekdays' | 'weekends' | 'flexible';
    status: VolunteerStatus;
};

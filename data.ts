
import { Disaster, Education, SafetyAction, DisasterType, ReliefGood } from "./types";
import { Waves, Mountain, Activity, Wind, Flame, Biohazard, Droplets } from "lucide-react";

export const disasters: Disaster[] = [
  {
    id: "flood",
    name: "Flood",
    status: "Safe",
    description: "Monitoring water levels in Chennai and Kanchipuram districts.",
    icon: Droplets,
  },
  {
    id: "landslide",
    name: "Landslide",
    status: "Safe",
    description: "Monitoring seismic and soil stability in the Nilgiris.",
    icon: Mountain,
  },
  {
    id: "earthquake",
    name: "Earthquake",
    status: "Safe",
    description: "Monitoring seismic activity in vulnerable zones.",
    icon: Activity,
  },
  {
    id: "cyclone",
    name: "Cyclone",
    status: "Safe",
    description: "Monitoring cyclone formation over the Bay of Bengal.",
    icon: Wind,
  },
  {
    id: "tsunami",
    name: "Tsunami",
    status: "Safe",
    description: "Monitoring seismic activity in the Indian Ocean.",
    icon: Waves,
  },
  {
    id: "forest-fire",
    name: "Forest Fire",
    status: "Safe",
    description: "Monitoring fire hotspots in the Western Ghats.",
    icon: Flame,
  },
  {
    id: "chemical-spill",
    name: "Chemical Spill",
    status: "Safe",
    description: "Monitoring industrial zones for hazardous material events.",
    icon: Biohazard,
  }
];

export const educationContent: Record<DisasterType, Education> = {
  Flood: {
    title: "Understanding Floods",
    description: "Floods are the most frequent type of natural disaster and occur when an overflow of water submerges land that is usually dry.",
    basics: "Learn about flash floods, river floods, and coastal floods. Understand the risks associated with each.",
    image: "https://picsum.photos/600/400",
    dataAiHint: "flooding water",
  },
  Landslide: {
    title: "Understanding Landslides",
    description: "A landslide is defined as the movement of rock, debris, or earth down a sloped section of land.",
    basics: "Landslides are caused by rain, earthquakes, volcanoes, or other factors that make the slope unstable.",
    image: "https://picsum.photos/600/400",
    dataAiHint: "landslide mud",
  },
  Earthquake: {
    title: "Understanding Earthquakes",
    description: "An earthquake is the shaking of the surface of the Earth resulting from a sudden release of energy in the Earth's lithosphere that creates seismic waves.",
    basics: "Learn about fault lines, seismic waves, and how earthquake magnitudes are measured.",
    image: "https://picsum.photos/600/400",
    dataAiHint: "cracked ground",
  },
  Cyclone: {
    title: "Understanding Cyclones",
    description: "A cyclone is a large-scale air mass that rotates around a strong center of low atmospheric pressure.",
    basics: "Understand cyclone categories, storm surges, and the difference between cyclones, hurricanes, and typhoons.",
    image: "https://picsum.photos/600/400",
    dataAiHint: "cyclone satellite",
  },
  Tsunami: {
    title: "Understanding Tsunamis",
    description: "A tsunami is a series of waves in a water body caused by the displacement of a large volume of water, generally in an ocean or a large lake.",
    basics: "Tsunamis are often caused by underwater earthquakes. Learn to recognize the natural warning signs.",
    image: "https://picsum.photos/600/400",
    dataAiHint: "tsunami wave",
  },
  "Forest Fire": {
    title: "Understanding Forest Fires",
    description: "A forest fire is an uncontrolled fire in an area of combustible vegetation that occurs in the countryside or a wilderness area.",
    basics: "Learn about the causes of forest fires, how they spread, and the different types such as crown fires and ground fires.",
    image: "https://picsum.photos/600/400",
    dataAiHint: "forest fire",
  },
  "Chemical Spill": {
    title: "Understanding Chemical Spills",
    description: "A chemical spill is the uncontrolled release of a hazardous chemical, either as a solid, liquid, or gas.",
    basics: "Learn about common hazardous materials, the importance of containment, and health risks associated with exposure.",
    image: "https://picsum.photos/600/400",
    dataAiHint: "chemical spill hazard",
  }
};

export const safetyActions: Record<DisasterType, SafetyAction[]> = {
    Flood: [
      { step: 1, action: "Move to higher ground immediately." },
      { step: 2, action: "Avoid walking or driving through floodwaters." },
      { step: 3, action: "Listen to emergency broadcasts for updates." },
    ],
    Landslide: [
      { step: 1, action: "Move away from the path of a landslide or debris flow." },
      { step: 2, action: "Listen for unusual sounds that might indicate moving debris." },
      { step: 3, action: "If you are near a stream or channel, be alert for any sudden increase or decrease in water flow." },
    ],
    Earthquake: [
      { step: 1, action: "Drop to the ground." },
      { step: 2, action: "Take Cover under a sturdy table or desk." },
      { step: 3, action: "Hold On until the shaking stops." },
    ],
    Cyclone: [
      { step: 1, action: "Stay indoors and away from windows." },
      { step: 2, action: "Secure loose objects outside your home." },
      { step: 3, action: "Have an emergency kit ready with food, water, and first aid." },
    ],
    Tsunami: [
      { step: 1, action: "If you are in a coastal area and feel an earthquake, move to higher ground." },
      { step: 2, action: "Listen to official warnings." },
      { step: 3, action: "Do not return to the coast until authorities say it is safe." },
    ],
    "Forest Fire": [
        { step: 1, action: "Evacuate immediately if authorities tell you to do so. "},
        { step: 2, action: "If not ordered to evacuate, stay informed on the fire's location and direction."},
        { step: 3, action: "Close all windows and doors to prevent smoke from entering your home."}
    ],
    "Chemical Spill": [
        { step: 1, action: "Evacuate the area immediately and stay upwind."},
        { step: 2, action: "Avoid contact with liquids and breathing in gases or fumes."},
        { step: 3, action: "Follow instructions from emergency services and do not return until the area is declared safe."}
    ]
  };

  export const reliefGoods: ReliefGood[] = [
    { id: '1', name: 'Medicine Kit', price: 0, image: 'https://m.media-amazon.com/images/I/61PMEXF67CL.jpg', dataAiHint: 'first aid kit' },
    { id: '2', name: 'Drinking Water (5L)', price: 0, image: 'https://www.bbassets.com/media/uploads/p/l/174367_2-bisleri-mineral-water.jpg', dataAiHint: 'water bottle' },
    { id: '3', name: 'Ready-to-eat Meals (x5)', price: 0, image: 'https://miro.medium.com/v2/resize:fit:600/1*DFmshyc5yR86fZ6Zqo2jAA.jpeg', dataAiHint: 'canned food' },
    { id: '4', name: 'Warm Blanket', price: 0, image: 'https://www.spreadhome.com/cdn/shop/files/05_7_56d834ea-1a20-4027-bd65-b039f3ca30da.jpg?v=1742037064', dataAiHint: 'wool blanket' },
    { id: '5', name: 'Sanitary Kit', price: 0, image: 'https://5.imimg.com/data5/SELLER/Default/2023/9/347733144/PR/LX/GI/199045428/sanitary-kits.jpg', dataAiHint: 'soap hygiene' },
    { id: '6', name: 'Flashlight & Batteries', price: 5, image: 'https://m.media-amazon.com/images/I/81AomZZ5lOL.jpg', dataAiHint: 'flashlight' },
];

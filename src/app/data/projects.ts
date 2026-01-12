export interface Project {
  id: string;  // Firestore 문서 ID는 문자열
  title: string;
  category: string;
  year: string;
  location: string;
  img: string;
  desc: string;
  heightClass?: string; // 추가: Tailwind 높이 클래스
}

export const projects: Project[] = [
  {
    id: "1",
    title: "MUSEUM OF LIGHT",
    category: "Architecture",
    year: "2024",
    location: "Seoul, KR",
    img: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=2070&auto=format&fit=crop",
    desc: "빛과 그림자의 경계를 탐구하는 현대 미술관 프로젝트."
  },
  {
    id: "2",
    title: "SILENT CONCRETE",
    category: "Interior",
    year: "2023",
    location: "Paris, FR",
    img: "https://images.unsplash.com/photo-1486718448742-163732cd1544?q=80&w=2070&auto=format&fit=crop",
    desc: "차가운 콘크리트 속에 숨겨진 따뜻한 질감을 표현."
  },
  {
    id: "3",
    title: "VOID & FORM",
    category: "Exhibition",
    year: "2025",
    location: "Berlin, DE",
    img: "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop",
    desc: "비어있음으로 공간을 채우는 역설적인 전시 디자인."
  },
  {
    id: "4",
    title: "NORDIC BREEZE",
    category: "Residence",
    year: "2024",
    location: "Oslo, NO",
    img: "https://images.unsplash.com/photo-1501183638710-841dd1904471?q=80&w=2070&auto=format&fit=crop",
    desc: "북유럽의 자연광을 실내로 끌어들인 주거 공간."
  },
  {
    id: "5",
    title: "URBAN OASIS",
    category: "Landscape",
    year: "2023",
    location: "New York, USA",
    img: "https://images.unsplash.com/photo-1767261359771-634e7ceea8b3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1cmJhbiUyMG9hc2lzJTIwdmVydGljYWwlMjBnYXJkZW4lMjBhcmNoaXRlY3R1cmV8ZW58MXx8fHwxNzY3ODM3MjYyfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    desc: "도심 속에서 자연을 만나는 수직 정원 프로젝트."
  },
  {
    id: "6",
    title: "GLASS HAUS",
    category: "Concept",
    year: "2025",
    location: "Tokyo, JP",
    img: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?q=80&w=2071&auto=format&fit=crop",
    desc: "투명성과 반사를 이용한 실험적인 주거 형태."
  }
];

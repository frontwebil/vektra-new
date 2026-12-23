/**
 * Команда Vektra: сторінка «Про нас» і автори статей блогу.
 * Модуль без серверних залежностей: його використовує і клієнтський редактор блогу.
 */
export const TEAM = [
  {
    id: "illia",
    name: "Ілля",
    area: "BUILD",
    role: "Full-Stack Developer",
    description:
      "Перетворює дизайн на стабільні вебпродукти, поєднуючи frontend, backend, бізнес-логіку та інтеграції в єдину систему.",
    photo: "/team/1.webp",
  },
  {
    id: "aryna",
    name: "Аріна",
    area: "EXPERIENCE",
    role: "UX/UI Designer",
    description:
      "Проєктує цифрові продукти навколо логіки користувача й задач бізнесу — від UX до цілісних інтерфейсів і дизайн-систем.",
    photo: "/team/2.webp",
  },
  {
    id: "yeva",
    name: "Єва",
    area: "IDENTITY",
    role: "Graphic Designer",
    description:
      "Створює айдентику, графіку та digital-візуали, що формують впізнаваний образ бренду й цілісну візуальну комунікацію.",
    photo: "/team/4.webp",
  },
  {
    id: "tymofii",
    name: "Тимофій",
    area: "CONNECT",
    role: "Communication Manager",
    description:
      "Координує комунікацію між клієнтом і командою, щоб задачі, рішення та весь процес залишалися зрозумілими на кожному етапі.",
    photo: "/team/3.webp",
  },
] as const;

export type TeamMember = (typeof TEAM)[number];
export type TeamMemberId = TeamMember["id"];

export const isTeamMember = (id: unknown): id is TeamMemberId => TEAM.some((m) => m.id === id);
export const teamMember = (id: TeamMemberId): TeamMember => TEAM.find((m) => m.id === id)!;

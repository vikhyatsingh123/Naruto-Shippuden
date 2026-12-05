import type { Network } from "../components/SocialIcon";

export const repo = { owner: "vikhyatsingh123", name: "Naruto-Shippuden" };
export const repoUrl = `https://github.com/${repo.owner}/${repo.name}`;
export const contactEmail = "vikhyatsingh628@gmail.com";

export type NavItem = { to: string; label: string; hint?: string; group?: "explore" };

// Items with a group live inside the Explore menu on desktop.
export const nav: NavItem[] = [
  { to: "/", label: "Home" },
  { to: "/characters", label: "Characters" },
  { to: "/teams", label: "Teams", group: "explore", hint: "Squads, clans and organizations" },
  { to: "/compare", label: "Versus", group: "explore", hint: "Put any two side by side" },
  { to: "/jutsu", label: "Jutsu", group: "explore", hint: "Every technique and who uses it" },
  { to: "/sagas", label: "Sagas", group: "explore", hint: "The story, arc by arc" },
  { to: "/game", label: "Games" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export const socials: { name: Network; label: string; handle: string; href: string }[] = [
  { name: "github", label: "GitHub", handle: "vikhyatsingh123", href: "https://github.com/vikhyatsingh123" },
  { name: "linkedin", label: "LinkedIn", handle: "Vikhyat Singh", href: "https://www.linkedin.com/in/vikhyat-singh-337777197/" },
  { name: "instagram", label: "Instagram", handle: "@vikhyat552", href: "https://www.instagram.com/vikhyat552/" },
  { name: "facebook", label: "Facebook", handle: "vikhyatsingh123", href: "https://facebook.com/vikhyatsingh123/" },
];

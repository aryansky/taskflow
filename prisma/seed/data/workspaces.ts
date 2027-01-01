type Workspace = {
  name: string;
  imageUrl: string;
  description: string | undefined;
};

export const demoUserSeedWorkspaces: Workspace[] = [
  {
    name: "Nova Labs",
    imageUrl: "https://picsum.photos/seed/nova-labs/400/400",
    description:
      "Research and experimentation workspace for new product ideas.",
  },
  {
    name: "Pixel Forge",
    imageUrl: "https://picsum.photos/seed/pixel-forge/400/400",
    description: "Design and frontend collaboration workspace.",
  },
  {
    name: "LaunchPad",
    imageUrl: "https://picsum.photos/seed/launchpad/400/400",
    description:
      "Workspace for planning upcoming releases and product launches.",
  },
  {
    name: "Atlas Technologies",
    imageUrl: "https://picsum.photos/seed/atlas-technologies/400/400",
    description:
      "Cross-functional workspace for engineering, product, and design teams.",
  },
];

export const seedWorkspaces: Workspace[] = [
  {
    name: "Acme Corp",
    imageUrl: "https://picsum.photos/seed/acme-corp/400/400",
    description:
      "Internal workspace for product development and company operations.",
  },
  {
    name: "TaskFlow",
    imageUrl: "https://picsum.photos/seed/taskflow/400/400",
    description: "Core engineering workspace for the TaskFlow application.",
  },
  {
    name: "Nimbus Studio",
    imageUrl: "https://picsum.photos/seed/nimbus-studio/400/400",
    description: "Creative workspace for UI, branding, and marketing assets.",
  },
  {
    name: "Vertex Systems",
    imageUrl: "https://picsum.photos/seed/vertex-systems/400/400",
    description: "Infrastructure and backend engineering workspace.",
  },
  {
    name: "Blue Horizon",
    imageUrl: "https://picsum.photos/seed/blue-horizon/400/400",
    description: undefined,
  },
  {
    name: "Quantum Works",
    imageUrl: "https://picsum.photos/seed/quantum-works/400/400",
    description: "Workspace dedicated to platform performance and scalability.",
  },
];

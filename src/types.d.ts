// CSS module declarations
declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}

// Image module declarations
declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

declare module '*.jpeg' {
  const content: string;
  export default content;
}

declare module '*.gif' {
  const content: string;
  export default content;
}

declare module '*.svg' {
  const content: string;
  export default content;
}

// PDFs are inlined by webpack (asset/inline) as data URLs
declare module '*.pdf' {
  const content: string;
  export default content;
}

// Audio inlined by webpack (asset/inline) as a data URL; loaded through a lazy import
declare module '*.wav' {
  const content: string;
  export default content;
}

// Video inlined the same way (the cat's wake clip)
declare module '*.mp4' {
  const content: string;
  export default content;
}

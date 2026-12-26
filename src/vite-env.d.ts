/// <reference types="vite/client" />

declare module '*.srt?raw' {
  const content: string;
  export default content;
}

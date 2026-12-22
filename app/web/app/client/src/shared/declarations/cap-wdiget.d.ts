export {};

declare global {
  interface Window {
    Cap: new (options: { apiEndpoint: string }) => CapInstance;

    __cap?: CapInstance;
  }

  interface CapInstance {
    solve(): Promise<{
      token: string;
    }>;

    addEventListener(
      type: "progress",
      listener: (event: CustomEvent<{ progress: number }>) => void,
    ): void;
  }
}

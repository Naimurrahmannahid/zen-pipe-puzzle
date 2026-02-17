declare global {
  interface Window {
    PokiSDK?: any;
  }
}

class PokiService {
  private static instance: PokiService;
  private isInitialized = false;
  private adblockActive = false;

  private constructor() {}

  public static getInstance(): PokiService {
    if (!PokiService.instance) {
      PokiService.instance = new PokiService();
    }
    return PokiService.instance;
  }

  public async init() {
    if (this.isInitialized) return;

    if (window.PokiSDK) {
      try {
        await window.PokiSDK.init();
        window.PokiSDK.gameLoadingFinished();
        this.isInitialized = true;
        console.log("PokiSDK initialized");
      } catch (error) {
        this.adblockActive = true;
        console.warn("PokiSDK blocked (Adblock likely)", error);
      }
    } else {
      console.warn("PokiSDK not found in window");
    }
  }

  public gameplayStart() {
    if (this.isInitialized && window.PokiSDK) {
      window.PokiSDK.gameplayStart();
    }
  }

  public gameplayStop() {
    if (this.isInitialized && window.PokiSDK) {
      window.PokiSDK.gameplayStop();
    }
  }

  public async commercialBreak(): Promise<void> {
    if (!this.isInitialized || !window.PokiSDK) return;
    
    this.gameplayStop();
    try {
      await window.PokiSDK.commercialBreak();
    } catch(e) {
      console.error(e);
    } finally {
      this.gameplayStart();
    }
  }

  public async rewardedBreak(): Promise<boolean> {
    if (!this.isInitialized || !window.PokiSDK) return true; // Fallback for dev

    this.gameplayStop();
    try {
      const success = await window.PokiSDK.rewardedBreak();
      this.gameplayStart();
      return success;
    } catch(e) {
      this.gameplayStart();
      return false;
    }
  }
}

export const poki = PokiService.getInstance();

export interface Finding {
  type: string;
  value: string;
  start: number;
  end: number;
  label?: string;
}

export interface DetectOptions {
  /** Pack names to enable. Default: all packs. */
  packs?: string[];
}

export interface MaskResult {
  text: string;
  map: Record<string, string>;
}

export interface Pack {
  label: string;
  description: string;
  detectors: string[];
}

export declare const PACKS: Record<string, Pack>;
export declare const TYPE_LABELS: Record<string, string>;

export declare const validators: {
  luhnValid(digits: string): boolean;
  ibanValid(raw: string): boolean;
  ssnValid(value: string): boolean;
  dobValid(value: string): boolean;
  vinValid(value: string): boolean;
  verhoeffValid(value: string): boolean;
  aadhaarValid(value: string): boolean;
};

/** Find personal data and secrets in text. Returns findings with spans. */
export declare function detect(text: string, options?: DetectOptions): Finding[];

/**
 * Replace every finding with a consistent placeholder such as <EMAIL_1>.
 * The same value always becomes the same placeholder. Returns the masked
 * text plus the placeholder to value map, which restore() consumes.
 */
export declare function mask(
  text: string,
  existingMap?: Record<string, string>,
  options?: DetectOptions
): MaskResult;

/** Swap placeholders in text back to their real values using a mask() map. */
export declare function restore(text: string, map: Record<string, string>): string;

declare const api: {
  detect: typeof detect;
  mask: typeof mask;
  restore: typeof restore;
  PACKS: typeof PACKS;
  TYPE_LABELS: typeof TYPE_LABELS;
  validators: typeof validators;
};

export default api;

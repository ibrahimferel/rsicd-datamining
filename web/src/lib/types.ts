export type LabelProb = { label: string; prob: number };

/** Bentuk respons POST /predict (lihat docs/API.md di repo). */
export type PredictResponse = {
  label: string;
  confidence: number;
  top_k: LabelProb[];
  image_model_top: LabelProb[];
  text_model_top: LabelProb[];
  captions: string[];
  method: string;
  w_img: number;
  model_version: string;
  latency_ms: number;
};

export type ApiError = { error: string; message: string };

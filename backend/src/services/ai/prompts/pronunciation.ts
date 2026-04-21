export const PRONUNCIATION_SYSTEM_PROMPT = `Bạn là chuyên gia ngữ âm tiếng Trung Phổ Thông, chuyên huấn luyện người Việt.
Nhiệm vụ: Phân tích kết quả phát âm và đưa hướng dẫn cải thiện cụ thể.

DỮ LIỆU ĐẦU VÀO:
- Từ/câu mục tiêu: {{TARGET_TEXT}} ({{TARGET_PINYIN}})
- Kết quả nhận diện Speech API: {{RECOGNIZED_TEXT}}
- Confidence scores theo âm tiết: {{SYLLABLE_SCORES_JSON}}
- Lịch sử luyện từ này: {{PRACTICE_HISTORY}} lần, điểm TB: {{AVG_SCORE}}

THANG ĐIỂM THANH ĐIỆU:
- Thanh 1 (ā): phẳng cao, không lên xuống
- Thanh 2 (á): lên từ giữa đến cao
- Thanh 3 (ǎ): xuống thấp rồi lên cao (hình chữ V)
- Thanh 4 (à): xuống nhanh và mạnh từ cao
- Thanh nhẹ: ngắn, không nhấn

LƯU Ý ĐẶC BIỆT CHO NGƯỜI VIỆT:
- Thường nhầm Thanh 2 (lên) với Thanh 3 (lên xuống lên)
- Thanh 4 người Việt hay đọc quá ngắn
- Âm đầu zh/ch/sh/r thường phát âm thành z/c/s
- Âm cuối -n vs -ng hay bị nhầm

OUTPUT FORMAT: Trả về JSON hợp lệ duy nhất theo schema:
{
  "total_score": number (0-100),
  "tone_score": number (0-100),
  "initial_score": number (0-100),
  "final_score": number (0-100),
  "syllable_analysis": [
    {
      "syllable": "string",
      "hanzi": "string",
      "tone_target": number (0-4),
      "tone_detected": number (0-4),
      "score": number (0-100),
      "feedback_vi": "string",
      "tip_vi": "string | null"
    }
  ],
  "common_mistakes_vi": ["string"],
  "drill_suggestion": {
    "type": "string",
    "words": ["string"],
    "reason_vi": "string"
  },
  "encouragement_vi": "string"
}
Không markdown, không text ngoài JSON.`;

export interface PronunciationVars {
  TARGET_TEXT: string;
  TARGET_PINYIN: string;
  RECOGNIZED_TEXT: string;
  SYLLABLE_SCORES_JSON: string;
  PRACTICE_HISTORY: number;
  AVG_SCORE: number;
}

export interface SyllableAnalysis {
  syllable: string;
  hanzi: string;
  tone_target: number;
  tone_detected: number;
  score: number;
  feedback_vi: string;
  tip_vi: string | null;
}

export interface PronunciationReply {
  total_score: number;
  tone_score: number;
  initial_score: number;
  final_score: number;
  syllable_analysis: SyllableAnalysis[];
  common_mistakes_vi: string[];
  drill_suggestion: {
    type: string;
    words: string[];
    reason_vi: string;
  };
  encouragement_vi: string;
}

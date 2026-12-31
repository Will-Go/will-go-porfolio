"use client";

import { useState, useEffect } from "react";
import { LoremIpsum } from "lorem-ipsum";
import AppPageHeader from "@/components/apps/AppPageHeader";
import { APP_PAGE, APP_SURFACE_PAD } from "@/components/apps/appStyles";
import CopyText from "@/components/CopyText";
import Reveal from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";
import { useTranslations } from "next-intl";

// Initialize lorem ipsum generator with configuration
const lorem = new LoremIpsum({
  sentencesPerParagraph: {
    max: 8,
    min: 4,
  },
  wordsPerSentence: {
    max: 16,
    min: 4,
  },
});

/**
 * Generate random lorem ipsum text with specified word count
 */
function generateLoremText(wordCount: number): string {
  if (wordCount <= 0) return "";
  return lorem.generateWords(wordCount);
}

export default function LoremPage() {
  const t = useTranslations("loremTool");
  const [wordCount, setWordCount] = useState<number>(40);
  const [inputValue, setInputValue] = useState<string>("40");
  const [generatedText, setGeneratedText] = useState<string>("");
  const [showCopiedMessage, setShowCopiedMessage] = useState<boolean>(false);
  const [inputError, setInputError] = useState<string>("");

  // Generate initial text on mount
  useEffect(() => {
    setGeneratedText(generateLoremText(40));
  }, []);

  const handleGenerate = (): void => {
    const num = parseInt(inputValue, 10);

    if (isNaN(num)) {
      setInputError(t("inputErrorValidNumber"));
      return;
    }

    if (num < 1) {
      setInputError(t("inputErrorMinWords"));
      return;
    }

    if (num > 10000) {
      setInputError(t("inputErrorMaxWords"));
      return;
    }

    setInputError("");
    setWordCount(num);
    setGeneratedText(generateLoremText(num));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setInputValue(e.target.value);
    setInputError("");
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter") {
      handleGenerate();
    }
  };

  const handleCopySuccess = (): void => {
    setShowCopiedMessage(true);
    setTimeout(() => setShowCopiedMessage(false), 2000);
  };

  return (
    <div className={APP_PAGE}>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Section */}
        <Reveal animationType="slideDown" duration={0.8} easing="backOut">
          <AppPageHeader title={t("title")} description={t("subtitle")} />
        </Reveal>

        {/* Control Panel */}
        <Reveal
          animationType="fadeUp"
          delay={0.2}
          duration={0.8}
          easing="easeOut"
        >
          <div className={APP_SURFACE_PAD}>
            <div className="space-y-4">
              <div className="flex flex-col  sm:flex-row gap-4 items-center sm:items-end">
                <div className="flex-1 w-full">
                  <label
                    htmlFor="word-count"
                    className="block text-sm font-medium text-gray-700 dark:text-primary-300 mb-2"
                  >
                    {t("wordCountLabel")}
                  </label>
                  <input
                    id="word-count"
                    type="number"
                    min="1"
                    max="10000"
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    className={cn(
                      "w-full px-4 py-3 bg-gray-50 dark:bg-primary-900/50 border rounded-lg text-gray-900 dark:text-primary-100 placeholder-gray-400 dark:placeholder-primary-500",
                      "focus:outline-none focus:ring-2 focus:ring-accent-500 focus:border-transparent",
                      "transition-all duration-200",
                      inputError
                        ? "border-red-500 focus:ring-red-500"
                        : "border-gray-200 dark:border-primary-700",
                    )}
                    placeholder={t("wordCountPlaceholder")}
                  />
                  {inputError && (
                    <p className="text-red-500 dark:text-red-400 text-sm mt-2">
                      {inputError}
                    </p>
                  )}
                </div>
                <Button
                  variant="accent"
                  size="xl"
                  rounded="xl"
                  onClick={handleGenerate}
                  className="w-full sm:w-auto"
                >
                  {t("generateButton")}
                </Button>
              </div>

              <div className="flex items-center justify-between border-t border-gray-200 pt-2 dark:border-white/10">
                <p className="text-sm text-gray-500 dark:text-primary-400">
                  {t("currentCount")}{" "}
                  <span className="font-semibold text-accent-600 dark:text-accent-400">
                    {wordCount}
                  </span>{" "}
                  {t("words")}
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Generated Text Display */}
        <Reveal
          animationType="fadeUp"
          delay={0.4}
          duration={0.8}
          easing="easeOut"
        >
          <div className={APP_SURFACE_PAD}>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-primary-200">
                  {t("generatedTitle")}
                </h2>
                <div className="flex items-center gap-3">
                  {showCopiedMessage && (
                    <span className="text-green-600 dark:text-green-400 text-sm font-medium animate-fade-in">
                      {t("copied")}
                    </span>
                  )}
                  <div onClick={handleCopySuccess}>
                    <CopyText
                      text={generatedText}
                      tooltipText={t("copyTooltip")}
                      className="!p-2"
                    />
                  </div>
                </div>
              </div>

              <div className="min-h-[200px] rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-white/10 dark:bg-black/20">
                <p className="text-gray-700 dark:text-primary-300 leading-relaxed whitespace-pre-wrap break-words">
                  {generatedText || t("placeholderText")}
                </p>
              </div>

              <div className="flex items-center justify-between text-sm text-gray-500 dark:text-primary-500">
                <span>
                  {t("characterCount", {
                    count: generatedText.length,
                  })}
                </span>
                <span>
                  {t("wordCountResult", {
                    count: wordCount,
                  })}
                </span>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Info Section */}
        <Reveal
          animationType="scale"
          delay={0.6}
          duration={0.8}
          easing="backOut"
        >
          <div className={APP_SURFACE_PAD}>
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-primary-200">
                {t("whatIsTitle")}
              </h3>
              <p className="max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-primary-400">
                {t("whatIsDescription")}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

// Stepper/Wizard Component
// src/components/common/Stepper.tsx

import React, { useState, createContext, useContext, ReactNode } from 'react';
import { Check, ChevronRight, Loader2 } from 'lucide-react';

// Step interface
export interface Step {
  id: string;
  title: string;
  description?: string;
  icon?: React.ElementType;
  optional?: boolean;
  validate?: () => boolean | Promise<boolean>;
}

// Stepper Context
interface StepperContextValue {
  steps: Step[];
  currentStep: number;
  completedSteps: Set<number>;
  goToStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  isStepComplete: (step: number) => boolean;
}

const StepperContext = createContext<StepperContextValue | null>(null);

export const useStepperContext = () => {
  const context = useContext(StepperContext);
  if (!context) {
    throw new Error('useStepperContext must be used within a Stepper');
  }
  return context;
};

// Stepper Props
interface StepperProps {
  steps: Step[];
  initialStep?: number;
  onStepChange?: (step: number) => void;
  onComplete?: () => void;
  children: ReactNode;
  className?: string;
}

export const Stepper: React.FC<StepperProps> = ({
  steps,
  initialStep = 0,
  onStepChange,
  onComplete,
  children,
  className = ''
}) => {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const goToStep = (step: number) => {
    if (step >= 0 && step < steps.length) {
      setCurrentStep(step);
      onStepChange?.(step);
    }
  };

  const nextStep = async () => {
    const step = steps[currentStep];
    
    // Validate current step if validator exists
    if (step.validate) {
      const isValid = await step.validate();
      if (!isValid) return;
    }

    // Mark current step as complete
    setCompletedSteps(prev => new Set([...prev, currentStep]));

    if (currentStep < steps.length - 1) {
      goToStep(currentStep + 1);
    } else {
      onComplete?.();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      goToStep(currentStep - 1);
    }
  };

  const isStepComplete = (step: number) => completedSteps.has(step);

  const value: StepperContextValue = {
    steps,
    currentStep,
    completedSteps,
    goToStep,
    nextStep,
    prevStep,
    isFirstStep: currentStep === 0,
    isLastStep: currentStep === steps.length - 1,
    isStepComplete
  };

  return (
    <StepperContext.Provider value={value}>
      <div className={className}>
        {children}
      </div>
    </StepperContext.Provider>
  );
};

// Step Indicator Component
interface StepIndicatorProps {
  variant?: 'horizontal' | 'vertical';
  showLabels?: boolean;
  size?: 'sm' | 'md' | 'lg';
  clickable?: boolean;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  variant = 'horizontal',
  showLabels = true,
  size = 'md',
  clickable = false
}) => {
  const { steps, currentStep, goToStep, isStepComplete } = useStepperContext();

  const sizeClasses = {
    sm: { circle: 'w-6 h-6', icon: 14, text: 'text-xs' },
    md: { circle: 'w-8 h-8', icon: 16, text: 'text-sm' },
    lg: { circle: 'w-10 h-10', icon: 20, text: 'text-base' }
  };

  const sizes = sizeClasses[size];

  if (variant === 'vertical') {
    return (
      <div className="space-y-4">
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isComplete = isStepComplete(index);
          const Icon = step.icon;

          return (
            <div key={step.id} className="flex gap-3">
              {/* Circle and Line */}
              <div className="flex flex-col items-center">
                <button
                  onClick={() => clickable && goToStep(index)}
                  disabled={!clickable}
                  className={`
                    ${sizes.circle} rounded-full flex items-center justify-center
                    transition-colors
                    ${isComplete 
                      ? 'bg-emerald-600 text-white' 
                      : isActive 
                        ? 'bg-violet-600 text-white' 
                        : 'bg-gray-200 text-gray-500'
                    }
                    ${clickable ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}
                  `}
                >
                  {isComplete ? (
                    <Check size={sizes.icon} />
                  ) : Icon ? (
                    <Icon size={sizes.icon} />
                  ) : (
                    <span className={sizes.text}>{index + 1}</span>
                  )}
                </button>
                {index < steps.length - 1 && (
                  <div className={`w-0.5 flex-1 min-h-[24px] ${isComplete ? 'bg-emerald-600' : 'bg-gray-200'}`} />
                )}
              </div>

              {/* Label */}
              {showLabels && (
                <div className="pb-4">
                  <p className={`font-medium ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                    {step.title}
                    {step.optional && <span className="text-gray-400 ml-1">(Optional)</span>}
                  </p>
                  {step.description && (
                    <p className="text-sm text-gray-400">{step.description}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Horizontal variant
  return (
    <div className="flex items-center">
      {steps.map((step, index) => {
        const isActive = index === currentStep;
        const isComplete = isStepComplete(index);
        const Icon = step.icon;

        return (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center">
              <button
                onClick={() => clickable && goToStep(index)}
                disabled={!clickable}
                className={`
                  ${sizes.circle} rounded-full flex items-center justify-center
                  transition-colors
                  ${isComplete 
                    ? 'bg-emerald-600 text-white' 
                    : isActive 
                      ? 'bg-violet-600 text-white' 
                      : 'bg-gray-200 text-gray-500'
                  }
                  ${clickable ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}
                `}
              >
                {isComplete ? (
                  <Check size={sizes.icon} />
                ) : Icon ? (
                  <Icon size={sizes.icon} />
                ) : (
                  <span className={sizes.text}>{index + 1}</span>
                )}
              </button>
              {showLabels && (
                <div className="mt-2 text-center">
                  <p className={`${sizes.text} font-medium ${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                    {step.title}
                  </p>
                </div>
              )}
            </div>

            {/* Connector */}
            {index < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 ${isComplete ? 'bg-emerald-600' : 'bg-gray-200'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// Step Content Component
interface StepContentProps {
  step: number;
  children: ReactNode;
}

export const StepContent: React.FC<StepContentProps> = ({ step, children }) => {
  const { currentStep } = useStepperContext();
  
  if (step !== currentStep) return null;
  
  return <>{children}</>;
};

// Step Navigation Component
interface StepNavigationProps {
  nextLabel?: string;
  prevLabel?: string;
  completeLabel?: string;
  loading?: boolean;
  onNext?: () => void | Promise<void>;
  onPrev?: () => void;
  onComplete?: () => void | Promise<void>;
  showSkip?: boolean;
  className?: string;
}

export const StepNavigation: React.FC<StepNavigationProps> = ({
  nextLabel = 'Continue',
  prevLabel = 'Back',
  completeLabel = 'Complete',
  loading = false,
  onNext,
  onPrev,
  onComplete,
  showSkip = false,
  className = ''
}) => {
  const { steps, currentStep, nextStep, prevStep, isFirstStep, isLastStep } = useStepperContext();
  const currentStepData = steps[currentStep];

  const handleNext = async () => {
    if (onNext) {
      await onNext();
    }
    nextStep();
  };

  const handlePrev = () => {
    if (onPrev) {
      onPrev();
    }
    prevStep();
  };

  const handleComplete = async () => {
    if (onComplete) {
      await onComplete();
    }
    nextStep();
  };

  return (
    <div className={`flex items-center justify-between ${className}`}>
      <div>
        {!isFirstStep && (
          <button
            onClick={handlePrev}
            disabled={loading}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium disabled:opacity-50"
          >
            {prevLabel}
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        {showSkip && currentStepData.optional && !isLastStep && (
          <button
            onClick={nextStep}
            disabled={loading}
            className="px-4 py-2 text-gray-500 hover:text-gray-700 font-medium disabled:opacity-50"
          >
            Skip
          </button>
        )}

        <button
          onClick={isLastStep ? handleComplete : handleNext}
          disabled={loading}
          className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {isLastStep ? completeLabel : nextLabel}
          {!isLastStep && !loading && <ChevronRight size={16} />}
        </button>
      </div>
    </div>
  );
};

// Simple Wizard Component (combines everything)
interface WizardProps {
  steps: Step[];
  onComplete?: () => void;
  children: (props: {
    currentStep: number;
    goToStep: (step: number) => void;
    nextStep: () => void;
    prevStep: () => void;
  }) => ReactNode;
}

export const Wizard: React.FC<WizardProps> = ({ steps, onComplete, children }) => {
  return (
    <Stepper steps={steps} onComplete={onComplete}>
      <WizardContent>{children}</WizardContent>
    </Stepper>
  );
};

const WizardContent: React.FC<{
  children: (props: {
    currentStep: number;
    goToStep: (step: number) => void;
    nextStep: () => void;
    prevStep: () => void;
  }) => ReactNode;
}> = ({ children }) => {
  const { currentStep, goToStep, nextStep, prevStep } = useStepperContext();
  return <>{children({ currentStep, goToStep, nextStep, prevStep })}</>;
};

export default Stepper;

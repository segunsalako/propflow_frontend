// Accordion Component
// src/components/common/Accordion.tsx

import React, { useState, useRef, useEffect, createContext, useContext, ReactNode } from 'react';
import { ChevronDown, ChevronRight, Plus, Minus } from 'lucide-react';

interface AccordionContextValue {
  expanded: string[];
  toggle: (id: string) => void;
  allowMultiple: boolean;
  variant: 'default' | 'bordered' | 'separated' | 'flush';
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

const useAccordionContext = () => {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error('AccordionItem must be used within an Accordion');
  }
  return context;
};

interface AccordionProps {
  defaultExpanded?: string[];
  expanded?: string[];
  onChange?: (expanded: string[]) => void;
  allowMultiple?: boolean;
  variant?: 'default' | 'bordered' | 'separated' | 'flush';
  children: ReactNode;
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  defaultExpanded = [],
  expanded: controlledExpanded,
  onChange,
  allowMultiple = false,
  variant = 'default',
  children,
  className = ''
}) => {
  const [internalExpanded, setInternalExpanded] = useState<string[]>(defaultExpanded);

  const expanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const toggle = (id: string) => {
    let newExpanded: string[];

    if (expanded.includes(id)) {
      newExpanded = expanded.filter(item => item !== id);
    } else {
      newExpanded = allowMultiple ? [...expanded, id] : [id];
    }

    if (controlledExpanded === undefined) {
      setInternalExpanded(newExpanded);
    }
    onChange?.(newExpanded);
  };

  const variantClasses = {
    default: 'divide-y divide-gray-200 border border-gray-200 rounded-lg',
    bordered: 'divide-y divide-gray-200 border border-gray-200 rounded-lg',
    separated: 'space-y-3',
    flush: 'divide-y divide-gray-200'
  };

  return (
    <AccordionContext.Provider value={{ expanded, toggle, allowMultiple, variant }}>
      <div className={`${variantClasses[variant]} ${className}`}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
};

interface AccordionItemProps {
  id: string;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

export const AccordionItem: React.FC<AccordionItemProps> = ({
  id,
  children,
  disabled = false,
  className = ''
}) => {
  const { expanded, variant } = useAccordionContext();
  const isExpanded = expanded.includes(id);

  const variantClasses = {
    default: '',
    bordered: '',
    separated: 'border border-gray-200 rounded-lg overflow-hidden',
    flush: ''
  };

  return (
    <div
      data-expanded={isExpanded}
      className={`
        ${variantClasses[variant]}
        ${disabled ? 'opacity-50' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

interface AccordionTriggerProps {
  id: string;
  children: ReactNode;
  icon?: 'chevron' | 'plus' | 'none';
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  className?: string;
}

export const AccordionTrigger: React.FC<AccordionTriggerProps> = ({
  id,
  children,
  icon = 'chevron',
  iconPosition = 'right',
  disabled = false,
  className = ''
}) => {
  const { expanded, toggle, variant } = useAccordionContext();
  const isExpanded = expanded.includes(id);

  const renderIcon = () => {
    if (icon === 'none') return null;

    const iconClass = `transition-transform duration-200 ${isExpanded ? 'transform rotate-180' : ''}`;

    if (icon === 'plus') {
      return isExpanded 
        ? <Minus size={18} className="text-gray-400" />
        : <Plus size={18} className="text-gray-400" />;
    }

    return <ChevronDown size={18} className={`text-gray-400 ${iconClass}`} />;
  };

  return (
    <button
      onClick={() => !disabled && toggle(id)}
      disabled={disabled}
      aria-expanded={isExpanded}
      aria-controls={`accordion-content-${id}`}
      className={`
        w-full flex items-center justify-between gap-3 p-4 text-left
        font-medium text-gray-900
        ${!disabled && 'hover:bg-gray-50'}
        ${disabled && 'cursor-not-allowed'}
        ${className}
      `}
    >
      {iconPosition === 'left' && renderIcon()}
      <span className="flex-1">{children}</span>
      {iconPosition === 'right' && renderIcon()}
    </button>
  );
};

interface AccordionContentProps {
  id: string;
  children: ReactNode;
  className?: string;
}

export const AccordionContent: React.FC<AccordionContentProps> = ({
  id,
  children,
  className = ''
}) => {
  const { expanded } = useAccordionContext();
  const isExpanded = expanded.includes(id);
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(contentRef.current.scrollHeight);
    }
  }, [children]);

  return (
    <div
      id={`accordion-content-${id}`}
      role="region"
      aria-labelledby={`accordion-trigger-${id}`}
      className="overflow-hidden transition-all duration-200 ease-in-out"
      style={{ height: isExpanded ? height : 0 }}
    >
      <div ref={contentRef} className={`p-4 pt-0 text-gray-600 ${className}`}>
        {children}
      </div>
    </div>
  );
};

// Simple Accordion (all-in-one)
interface SimpleAccordionItem {
  id: string;
  title: string | ReactNode;
  content: ReactNode;
  disabled?: boolean;
  icon?: React.ElementType;
}

interface SimpleAccordionProps {
  items: SimpleAccordionItem[];
  defaultExpanded?: string[];
  expanded?: string[];
  onChange?: (expanded: string[]) => void;
  allowMultiple?: boolean;
  variant?: AccordionProps['variant'];
  iconStyle?: AccordionTriggerProps['icon'];
  iconPosition?: AccordionTriggerProps['iconPosition'];
  className?: string;
}

export const SimpleAccordion: React.FC<SimpleAccordionProps> = ({
  items,
  defaultExpanded,
  expanded,
  onChange,
  allowMultiple = false,
  variant = 'default',
  iconStyle = 'chevron',
  iconPosition = 'right',
  className = ''
}) => {
  return (
    <Accordion
      defaultExpanded={defaultExpanded}
      expanded={expanded}
      onChange={onChange}
      allowMultiple={allowMultiple}
      variant={variant}
      className={className}
    >
      {items.map(item => (
        <AccordionItem key={item.id} id={item.id} disabled={item.disabled}>
          <AccordionTrigger
            id={item.id}
            icon={iconStyle}
            iconPosition={iconPosition}
            disabled={item.disabled}
          >
            <span className="flex items-center gap-2">
              {item.icon && <item.icon size={18} className="text-gray-400" />}
              {item.title}
            </span>
          </AccordionTrigger>
          <AccordionContent id={item.id}>
            {item.content}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
};

// FAQ Accordion (styled for FAQs)
interface FAQItem {
  question: string;
  answer: string | ReactNode;
}

interface FAQAccordionProps {
  items: FAQItem[];
  allowMultiple?: boolean;
  className?: string;
}

export const FAQAccordion: React.FC<FAQAccordionProps> = ({
  items,
  allowMultiple = false,
  className = ''
}) => {
  return (
    <Accordion
      allowMultiple={allowMultiple}
      variant="separated"
      className={className}
    >
      {items.map((item, index) => {
        const id = `faq-${index}`;
        return (
          <AccordionItem key={id} id={id}>
            <AccordionTrigger id={id} icon="plus">
              {item.question}
            </AccordionTrigger>
            <AccordionContent id={id}>
              {typeof item.answer === 'string' ? (
                <p>{item.answer}</p>
              ) : (
                item.answer
              )}
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
};

export default Accordion;

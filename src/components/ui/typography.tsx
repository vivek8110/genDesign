import React, { forwardRef, JSX } from 'react';
import { cn } from '../../lib/utils';

// Reusable helper to create components with consistent structure
const createComponent = <T extends HTMLElement>(
    tag: keyof JSX.IntrinsicElements,
    defaultClassName: string,
    displayName: string
) => {
    const Component = forwardRef<T, React.HTMLAttributes<T>>((props, ref) => {
        return React.createElement(
            tag,
            { ...props, ref, className: cn(defaultClassName, props.className) },
            props.children
        );
    });
    Component.displayName = displayName;
    return Component;
};

export const H1 = createComponent<HTMLHeadingElement>(
    'h1',
    'scroll-m-20 text-[32px] font-medium lg:text-[56px] leading-[120%]',
    'H1'
);

export const H2 = createComponent<HTMLHeadingElement>(
    'h2',
    'scroll-m-20 text-[38px] md:text-[60px] font-medium leading-[120%]',
    'H2'
);

export const H3 = createComponent<HTMLHeadingElement>(
    'h3',
    'text-[28px] md:text-[32px] font-semibold leading-[120%]',
    'H3'
);

export const H4 = createComponent<HTMLHeadingElement>(
    'h4',
    'text-[24px] md:text-[32px] font-medium leading-[120%]',
    'H4'
);

export const Lead = createComponent<HTMLParagraphElement>(
    'p',
    'text-[42px] md:text-[56px] font-medium leading-[120%]',
    'Lead'
);

export const P = createComponent<HTMLParagraphElement>(
    'p',
    'leading-[28px] text-[16px] md:text-[18px] text-foreground/75',
    'P'
);

export const Large = createComponent<HTMLDivElement>(
    'div',
    'text-[20px] md:text-[24px] font-semibold',
    'Large'
);

export const Small = createComponent<HTMLParagraphElement>(
    'p',
    'text-[12px] font-medium leading-none',
    'Small'
);

export const Muted = createComponent<HTMLSpanElement>(
    'span',
    'text-sm text-muted-foreground',
    'Muted'
);

export const InlineCode = createComponent<HTMLSpanElement>(
    'code',
    'relative rounded-sm bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold',
    'InlineCode'
);

export const MultilineCode = createComponent<HTMLPreElement>(
    'pre',
    'relative rounded-sm bg-muted p-4 font-mono text-sm font-semibold overflow-x-auto',
    'MultilineCode'
);

export const List = createComponent<HTMLUListElement>(
    'ul',
    'my-6 ml-6 list-disc [&>li]:mt-2',
    'List'
);

export const Quote = createComponent<HTMLQuoteElement>(
    'blockquote',
    'mt-6 border-l-2 pl-6 italic text-muted-foreground',
    'Quote'
);
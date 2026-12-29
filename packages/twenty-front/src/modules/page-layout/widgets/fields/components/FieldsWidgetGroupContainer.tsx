import { styled } from '@linaria/react';
import { useState } from 'react';
import { Section } from 'twenty-ui/components/layout';
import { ExpansionChevron } from 'twenty-ui/icon';
import { Collapsible } from 'twenty-ui/primitives/layout';
import { useTheme, themeCssVariables } from 'twenty-ui/theme';

// A section is a grey panel with its name on top and the fields on a white card inside.
const StyledGroup = styled.div<{ isSection: boolean }>`
  background: ${({ isSection }) =>
    isSection ? themeCssVariables.background.secondary : 'transparent'};
  border-radius: ${themeCssVariables.border.radius.lg};
  margin: ${({ isSection }) =>
    isSection
      ? `0 var(--widget-card-padding-inline) ${themeCssVariables.spacing[3]}`
      : '0'};
  padding: ${({ isSection }) =>
    isSection ? themeCssVariables.spacing[3] : '0'};
  /* The section root asks for full width; with side margins that would run past the edge */
  width: ${({ isSection }) => (isSection ? 'auto' : '100%')};

  &:first-of-type {
    margin-top: ${({ isSection }) =>
      isSection ? 'var(--widget-card-title-padding-top)' : '0'};
  }
`;

const StyledHeader = styled.button`
  align-items: center;
  background: none;
  border: none;
  border-radius: ${themeCssVariables.border.radius.sm};
  color: inherit;
  cursor: pointer;
  display: flex;
  font: inherit;
  gap: ${themeCssVariables.spacing[1]};
  height: 24px;
  padding: 0;
  width: 100%;

  &:focus-visible {
    outline: 2px solid ${themeCssVariables.accent.accent7};
    outline-offset: 2px;
  }
`;

const StyledTitleLabel = styled.div<{ isSection: boolean }>`
  color: ${({ isSection }) =>
    isSection
      ? themeCssVariables.font.color.primary
      : themeCssVariables.font.color.tertiary};
  font-size: ${themeCssVariables.font.size.md};
  font-weight: ${themeCssVariables.font.weight.semiBold};
`;

type FieldsWidgetGroupContainerProps = {
  children: React.ReactNode;
  title: string;
  defaultExpanded?: boolean;
  isSection?: boolean;
};

export const FieldsWidgetGroupContainer = ({
  children,
  title,
  defaultExpanded = true,
  isSection = false,
}: FieldsWidgetGroupContainerProps) => {
  const theme = useTheme();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <Section.Root render={<StyledGroup isSection={isSection} />}>
      <Collapsible.Root open={isExpanded} onOpenChange={setIsExpanded}>
        <Collapsible.Trigger render={<StyledHeader />}>
          <StyledTitleLabel isSection={isSection}>{title}</StyledTitleLabel>
          <ExpansionChevron
            isExpanded={isExpanded}
            variant="disclosure"
            size="12px"
            stroke={theme.icon.stroke.lg}
            color={themeCssVariables.font.color.tertiary}
          />
        </Collapsible.Trigger>
        <Collapsible.Panel>{children}</Collapsible.Panel>
      </Collapsible.Root>
    </Section.Root>
  );
};

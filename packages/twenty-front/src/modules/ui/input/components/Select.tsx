import { SelectOptionIcon } from '@/ui/input/components/SelectOptionIcon';
import { type SelectProps } from '@/ui/input/types/SelectProps';
import { SelectMenu, type SelectMenuRow } from '@/ui/input/components/SelectMenu';
import { GenericDropdownContentWidth } from '@/ui/layout/dropdown/constants/GenericDropdownContentWidth';
import { useSelectTriggerFocus } from '@/ui/input/hooks/useSelectTriggerFocus';
import { hasFullFormFieldBorder } from '@/ui/input/utils/hasFullFormFieldBorder';
import { styled } from '@linaria/react';
import { useMemo, useRef, useState } from 'react';
import { VisuallyHidden } from 'twenty-ui/primitives/accessibility';
import { Tag } from 'twenty-ui/primitives/data-display';

import { type SelectValue } from '@/ui/input/components/internal/select/types';
import { getSelectOptionIdentifier } from '@/ui/input/components/internal/select/utils/getSelectOptionIdentifier';
import { isFocusMovingWithinSelect } from '@/ui/input/components/internal/select/utils/isFocusMovingWithinSelect';
import { isSelectOptionMatchingSearch } from '@/ui/input/components/internal/select/utils/isSelectOptionMatchingSearch';
import { SelectControl } from '@/ui/input/components/SelectControl';
import { isNonEmptyArray, isNonEmptyString } from '@sniptt/guards';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';
import { normalizeSearchText } from 'twenty-ui/utilities';
import { useLingui } from '@lingui/react/macro';

const StyledContainer = styled.div<{ fullWidth?: boolean }>`
  width: ${({ fullWidth }) => (fullWidth ? '100%' : 'auto')};
`;

const StyledSelectTrigger = styled.div<{ hasOutline: boolean }>`
  cursor: pointer;
  outline: ${({ hasOutline }) => (hasOutline ? 'revert' : 'none')};
`;

const StyledLabel = styled.span`
  color: ${themeCssVariables.font.color.light};
  display: block;
  font-size: ${themeCssVariables.font.size.xs};
  font-weight: ${themeCssVariables.font.weight.semiBold};
  margin-bottom: ${themeCssVariables.spacing[1]};
`;

const StyledDescription = styled.span`
  color: ${themeCssVariables.font.color.light};
  font-size: ${themeCssVariables.font.size.sm};
`;

export const Select = <TValue extends SelectValue>({
  className,
  disabled: disabledFromProps,
  selectSizeVariant,
  dropdownId: _dropdownId,
  dropdownWidth = GenericDropdownContentWidth.Medium,
  dropdownWidthAuto = false,
  emptyOption,
  fullWidth,
  label,
  ariaLabel,
  description,
  onChange,
  onBlur,
  options,
  value,
  withSearchInput,
  needIconCheck: _needIconCheck,
  pinnedOption,
  callToActionButton,
  dropdownSideOffset = 0,
  hasRightElement,
  showContextualTextInControl = true,
  showIconInControl = true,
  variant = 'default',
  renderAsTag = false,
}: SelectProps<TValue>) => {
  const { t } = useLingui();
  const accessibleName = [ariaLabel, label].find(isNonEmptyString);
  const dropdownContentRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const [searchInputValue, setSearchInputValue] = useState('');
  const { isTriggerFocused, handleTriggerFocus, handleTriggerBlur } =
    useSelectTriggerFocus();

  const selectedOption = useMemo(() => {
    if (isDefined(pinnedOption) && pinnedOption.value === value) {
      return pinnedOption;
    }

    const fromMatchingOption = options.find(
      ({ value: optionValue }) => optionValue === value,
    );

    if (isDefined(fromMatchingOption)) {
      return fromMatchingOption;
    }

    if (isDefined(emptyOption)) {
      return emptyOption;
    }

    if (isNonEmptyArray(options)) {
      return options[0];
    }

    return null;
  }, [emptyOption, options, pinnedOption, value]);

  const normalizedSearchInputValue = normalizeSearchText(searchInputValue);

  const filteredOptions = useMemo(
    () =>
      options.filter((option) =>
        isSelectOptionMatchingSearch({ option, normalizedSearchInputValue }),
      ),
    [options, normalizedSearchInputValue],
  );

  const isDisabled =
    disabledFromProps ||
    (options.length <= 1 &&
      !isDefined(pinnedOption) &&
      !isDefined(callToActionButton) &&
      (!isDefined(emptyOption) || selectedOption !== emptyOption));

  const shouldShowPinnedOption =
    isDefined(pinnedOption) &&
    isSelectOptionMatchingSearch({
      option: pinnedOption,
      normalizedSearchInputValue,
    });

  const controlSelectedOption = useMemo(() => {
    if (!isDefined(selectedOption)) {
      return selectedOption;
    }

    return {
      ...selectedOption,
      contextualText: showContextualTextInControl
        ? selectedOption.contextualText
        : undefined,
      Icon: showIconInControl ? selectedOption.Icon : undefined,
    };
  }, [selectedOption, showContextualTextInControl, showIconInControl]);

  const isShowingEmptyPrompt =
    isDefined(emptyOption) &&
    selectedOption === emptyOption &&
    !isDefined(emptyOption.Icon);

  if (!isDefined(controlSelectedOption)) {
    return <></>;
  }

  const selectableOptions = isDefined(pinnedOption)
    ? [pinnedOption, ...options]
    : options;

  const closeMenu = ({ refocus }: { refocus: boolean }) => {
    setIsOpen(false);

    if (refocus) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  const optionRows: SelectMenuRow[] = filteredOptions.map((option) => {
    const tagColor = renderAsTag ? option.color : undefined;
    const isColoredTag = isDefined(tagColor);

    return {
      id: `option-${getSelectOptionIdentifier(option.value)}-${option.label}`,
      label: option.label,
      content: isColoredTag ? (
        <Tag color={tagColor}>{option.label}</Tag>
      ) : (
        option.label
      ),
      startContent: isColoredTag ? undefined : (
        <>
          <SelectOptionIcon Icon={option.Icon} color={option.iconThemeColor} />
          {option.LeftComponent}
        </>
      ),
      contextualText: isColoredTag ? undefined : option.contextualText,
      description: option.description,
      disabled: option.disabled,
      isSelected: option.value === value,
    };
  });

  const pinnedRows: SelectMenuRow[] =
    shouldShowPinnedOption && isDefined(pinnedOption)
      ? [
          {
            id: `pinned-${getSelectOptionIdentifier(pinnedOption.value)}`,
            label: pinnedOption.label,
            content: pinnedOption.label,
            startContent: (
              <>
                <SelectOptionIcon
                  Icon={pinnedOption.Icon}
                  color={pinnedOption.iconThemeColor}
                />
                {pinnedOption.LeftComponent}
              </>
            ),
            contextualText: pinnedOption.contextualText,
            disabled: pinnedOption.disabled,
            isSelected: pinnedOption.value === value,
            hasSeparatorAfter: isNonEmptyArray(filteredOptions),
          },
        ]
      : [];

  const CALL_TO_ACTION_ROW_ID = 'call-to-action';
  const callToActionRows: SelectMenuRow[] = isDefined(callToActionButton)
    ? [
        {
          id: CALL_TO_ACTION_ROW_ID,
          label: callToActionButton.text,
          content: callToActionButton.text,
          startContent: <SelectOptionIcon Icon={callToActionButton.Icon} />,
          isSelected: false,
          keepOpenOnChoose: true,
        },
      ]
    : [];

  const rowsBeforeCallToAction = [...pinnedRows, ...optionRows];
  const lastRowBeforeCallToAction =
    rowsBeforeCallToAction[rowsBeforeCallToAction.length - 1];
  const menuRows: SelectMenuRow[] = [
    ...rowsBeforeCallToAction.map((row) =>
      row === lastRowBeforeCallToAction && isNonEmptyArray(callToActionRows)
        ? { ...row, hasSeparatorAfter: true }
        : row,
    ),
    ...callToActionRows,
  ];

  const handleChoose = (row: SelectMenuRow) => {
    if (row.id === CALL_TO_ACTION_ROW_ID) {
      const trigger = triggerRef.current;

      if (trigger !== null) {
        // The button's handler only needs the place the press came from
        callToActionButton?.onClick({
          currentTarget: trigger,
          target: trigger,
          preventDefault: () => undefined,
          stopPropagation: () => undefined,
        } as unknown as Parameters<
          NonNullable<typeof callToActionButton>['onClick']
        >[0]);
      }
      return;
    }

    const option = selectableOptions.find(
      (selectableOption) =>
        row.id ===
          `option-${getSelectOptionIdentifier(selectableOption.value)}-${selectableOption.label}` ||
        row.id === `pinned-${getSelectOptionIdentifier(selectableOption.value)}`,
    );

    closeMenu({ refocus: true });

    if (!isDefined(option)) {
      return;
    }

    onChange?.(option.value);
    onBlur?.();
  };

  return (
    <StyledContainer
      className={className}
      fullWidth={fullWidth}
      onBlur={(event) => {
        if (
          isOpen ||
          isFocusMovingWithinSelect({
            event,
            dropdownContent: dropdownContentRef.current,
          })
        ) {
          return;
        }

        onBlur?.();
      }}
    >
      {isNonEmptyString(label) && <StyledLabel>{label}</StyledLabel>}
      {isDisabled ? (
        <SelectControl
          renderAsTag={renderAsTag}
          selectedOption={controlSelectedOption}
          textAccent={isShowingEmptyPrompt ? 'placeholder' : 'default'}
          isDisabled={isDisabled}
          selectSizeVariant={selectSizeVariant}
          hasRightElement={hasRightElement}
          variant={variant}
        />
      ) : (
        <>
          <StyledSelectTrigger
            ref={triggerRef}
            role="combobox"
            tabIndex={0}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-label={accessibleName}
            hasOutline={!hasFullFormFieldBorder({ hasRightElement, variant })}
            onFocus={handleTriggerFocus}
            onBlur={handleTriggerBlur}
            onClick={() => {
              if (!isOpen) {
                setSearchInputValue('');
              }
              setIsOpen(!isOpen);
            }}
            onKeyDown={(event) => {
              if (
                !isOpen &&
                ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)
              ) {
                event.preventDefault();
                event.stopPropagation();
                setSearchInputValue('');
                setIsOpen(true);
              }
            }}
          >
            {isNonEmptyString(ariaLabel) && (
              <VisuallyHidden>{ariaLabel}</VisuallyHidden>
            )}
            <SelectControl
              renderAsTag={renderAsTag}
              selectedOption={controlSelectedOption}
              textAccent={isShowingEmptyPrompt ? 'placeholder' : 'default'}
              isDisabled={isDisabled}
              selectSizeVariant={selectSizeVariant}
              hasRightElement={hasRightElement}
              isFocused={isTriggerFocused || isOpen}
              variant={variant}
            />
          </StyledSelectTrigger>
          {isOpen && (
            <SelectMenu
              anchorRef={triggerRef}
              menuRef={dropdownContentRef}
              rows={menuRows}
              onChoose={handleChoose}
              onClose={() => {
                closeMenu({ refocus: false });
                onBlur?.();
              }}
              ariaLabel={accessibleName ?? t`Options`}
              width={dropdownWidthAuto ? 'anchor' : dropdownWidth}
              sideOffset={dropdownSideOffset}
              search={
                withSearchInput === true
                  ? {
                      value: searchInputValue,
                      onChange: setSearchInputValue,
                      placeholder: t`Search`,
                    }
                  : undefined
              }
              emptyText={t`No results`}
            />
          )}
        </>
      )}
      {isNonEmptyString(description) && (
        <StyledDescription>{description}</StyledDescription>
      )}
    </StyledContainer>
  );
};

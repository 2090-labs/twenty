import { APP_HEADER_HEIGHT } from '@/ui/layout/constants/AppHeaderHeight';
import { styled } from '@linaria/react';
import { themeCssVariables } from 'twenty-ui/theme';

export const StyledPageHeader = styled.div`
  align-items: center;
  background-color: ${themeCssVariables.background.primary};
  box-sizing: border-box;
  min-height: ${APP_HEADER_HEIGHT}px;
  padding: 0 ${themeCssVariables.spacing[6]};

  @media (max-width: 768px) {
    padding: 0 ${themeCssVariables.spacing[4]};

    /* The page's own actions are real 38px buttons on a phone. */
    [data-icon-size] {
      --tw-button-size: 38px !important;
    }
  }
`;

import { styled } from '@linaria/react';
import { themeCssVariables } from 'twenty-ui/theme';

export const StyledAuthContent = styled.div`
  align-items: center;
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  justify-content: center;
  padding: ${themeCssVariables.spacing[10]};

  /* Sign-in follows the design system: 40px fields and buttons (44px on a phone), and one orange main action. */
  input:not([type='checkbox']) {
    border-radius: 10px !important;
    font-size: 15px;
    height: 40px;
    padding: 0 12px;
  }

  button {
    border-radius: 10px !important;
    font-size: 15px;
    font-weight: 500;
    height: 40px;
  }

  button[type='submit'] {
    background: linear-gradient(#f59b5c, #f0823e);
    border-color: transparent;
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.35);
    color: #0c0c0d;
  }

  button[type='submit']:disabled {
    opacity: 0.5;
  }

  form {
    gap: 12px;
  }

  @media (max-width: 768px) {
    padding: ${themeCssVariables.spacing[6]};

    input:not([type='checkbox']),
    button {
      font-size: 16px;
      height: 44px;
    }
  }
`;

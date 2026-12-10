/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import React from 'react';
import { EuiCode, EuiFieldText, EuiFormRow } from '@elastic/eui';
import { FormattedMessage } from '@kbn/i18n-react';
import { useController, type Control } from 'react-hook-form';

import { TIMESTAMP_LOGICAL_FIELD_NAME } from '../../constants';
import type { CreateDatasetFormValues } from '../../create_dataset_form_state';
import { createDatasetWizardStrings } from '../../create_dataset_wizard_i18n';

export function TimestampColumnField({ control }: { control: Control<CreateDatasetFormValues> }) {
  const { field } = useController({ name: 'settings.timestamp_column', control });

  return (
    <EuiFormRow
      label={createDatasetWizardStrings.settingsTimestampColumnOptionalLabel}
      helpText={
        <FormattedMessage
          id="xpack.dataFederation.createDatasetForm.settingsTimestampColumnHelpText"
          defaultMessage="Table column that holds each row's time, exposed as {timestampField}. Queries and dashboards can't filter by time without it."
          values={{ timestampField: <EuiCode>{TIMESTAMP_LOGICAL_FIELD_NAME}</EuiCode> }}
        />
      }
      fullWidth
    >
      <EuiFieldText
        data-test-subj="createDatasetTimestampColumn"
        fullWidth
        autoComplete="off"
        value={field.value}
        onChange={(e) => field.onChange(e.target.value)}
        onBlur={field.onBlur}
        name={field.name}
        inputRef={field.ref}
      />
    </EuiFormRow>
  );
}

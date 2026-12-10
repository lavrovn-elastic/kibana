/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import React from 'react';
import { i18n } from '@kbn/i18n';
import {
  EuiFieldPassword,
  EuiFieldText,
  EuiFormRow,
  EuiSpacer,
  EuiText,
  EuiTitle,
} from '@elastic/eui';

import { type Control, useController } from 'react-hook-form';
import type { CreateDataSourceFlyoutFormValues } from './types';

const URL_PLACEHOLDER = 'https://clickhouse.example.com:8443';

export const validateClickHouseUrl = (value?: string): string | true => {
  const trimmed = value?.trim();
  if (!trimmed) {
    return clickHouseStrings.urlRequired;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return clickHouseStrings.urlInvalid;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return clickHouseStrings.urlInvalid;
  }
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    return clickHouseStrings.urlExtraParts;
  }
  return true;
};

export function CreateDataSourceFlyoutTypeSettingsClickHouse({
  control,
}: {
  control: Control<CreateDataSourceFlyoutFormValues, any>;
}) {
  const { field: urlField, fieldState: urlState } = useController({
    name: 'settings.url',
    control,
    rules: { validate: validateClickHouseUrl },
  });
  const { field: databaseField } = useController({
    name: 'settings.database',
    control,
  });
  const { field: usernameField } = useController({
    name: 'settings.username',
    control,
  });
  const { field: passwordField } = useController({
    name: 'settings.password',
    control,
  });

  return (
    <>
      <EuiSpacer size="m" />
      <EuiFormRow
        label={clickHouseStrings.urlLabel}
        helpText={clickHouseStrings.urlHelp}
        fullWidth
        isInvalid={Boolean(urlState.error)}
        error={urlState.error?.message}
      >
        <EuiFieldText
          data-test-subj="createDataSourceFlyoutClickHouseUrl"
          fullWidth
          autoComplete="off"
          placeholder={URL_PLACEHOLDER}
          isInvalid={Boolean(urlState.error)}
          value={urlField.value ?? ''}
          onChange={(e) => urlField.onChange(e.target.value)}
          name={urlField.name}
          inputRef={urlField.ref}
        />
      </EuiFormRow>
      <EuiFormRow
        label={clickHouseStrings.databaseLabel}
        helpText={clickHouseStrings.databaseHelp}
        fullWidth
      >
        <EuiFieldText
          data-test-subj="createDataSourceFlyoutClickHouseDatabase"
          fullWidth
          autoComplete="off"
          value={databaseField.value ?? ''}
          onChange={(e) => databaseField.onChange(e.target.value)}
          name={databaseField.name}
          inputRef={databaseField.ref}
        />
      </EuiFormRow>
      <EuiSpacer size="m" />
      <EuiTitle size="xs">
        <h3>{clickHouseStrings.authenticationTitle}</h3>
      </EuiTitle>
      <EuiSpacer size="s" />
      <EuiText size="s" color="subdued">
        <p>{clickHouseStrings.authenticationDescription}</p>
      </EuiText>
      <EuiSpacer size="s" />
      <EuiFormRow
        label={clickHouseStrings.usernameLabel}
        helpText={clickHouseStrings.usernameHelp}
        fullWidth
      >
        <EuiFieldText
          data-test-subj="createDataSourceFlyoutClickHouseUsername"
          fullWidth
          autoComplete="off"
          value={usernameField.value ?? ''}
          onChange={(e) => usernameField.onChange(e.target.value)}
          name={usernameField.name}
          inputRef={usernameField.ref}
        />
      </EuiFormRow>
      <EuiFormRow label={clickHouseStrings.passwordLabel} fullWidth>
        <EuiFieldPassword
          type="dual"
          data-test-subj="createDataSourceFlyoutClickHousePassword"
          fullWidth
          autoComplete="new-password"
          value={passwordField.value ?? ''}
          onChange={(e) => passwordField.onChange(e.target.value)}
          name={passwordField.name}
          inputRef={passwordField.ref}
        />
      </EuiFormRow>
    </>
  );
}

const clickHouseStrings = {
  urlLabel: i18n.translate('xpack.dataFederation.createFlyout.clickhouse.fields.url', {
    defaultMessage: 'URL',
  }),
  urlHelp: i18n.translate('xpack.dataFederation.createFlyout.clickhouse.fields.urlHelp', {
    defaultMessage: 'The HTTP or HTTPS address of the ClickHouse HTTP interface.',
  }),
  urlRequired: i18n.translate('xpack.dataFederation.createFlyout.clickhouse.fields.urlRequired', {
    defaultMessage: 'URL is required.',
  }),
  urlInvalid: i18n.translate('xpack.dataFederation.createFlyout.clickhouse.fields.urlInvalid', {
    defaultMessage: 'Enter an http or https URL, for example https://clickhouse.example.com:8443.',
  }),
  urlExtraParts: i18n.translate(
    'xpack.dataFederation.createFlyout.clickhouse.fields.urlExtraParts',
    {
      defaultMessage:
        'Remove the user name, password, query or fragment from the URL. Enter credentials in the fields below.',
    }
  ),
  databaseLabel: i18n.translate('xpack.dataFederation.createFlyout.clickhouse.fields.database', {
    defaultMessage: 'Database',
  }),
  databaseHelp: i18n.translate('xpack.dataFederation.createFlyout.clickhouse.fields.databaseHelp', {
    defaultMessage: 'Optional. Used by datasets whose resource names only a table.',
  }),
  authenticationTitle: i18n.translate(
    'xpack.dataFederation.createFlyout.clickhouse.authenticationTitle',
    {
      defaultMessage: 'Authentication',
    }
  ),
  authenticationDescription: i18n.translate(
    'xpack.dataFederation.createFlyout.clickhouse.authenticationDescription',
    {
      defaultMessage:
        'Elastic stores the password encrypted. Use a read-only ClickHouse user that can only select the tables you want to query.',
    }
  ),
  usernameLabel: i18n.translate('xpack.dataFederation.createFlyout.clickhouse.fields.username', {
    defaultMessage: 'Username',
  }),
  usernameHelp: i18n.translate('xpack.dataFederation.createFlyout.clickhouse.fields.usernameHelp', {
    defaultMessage: 'Optional. ClickHouse uses the default user when this is empty.',
  }),
  passwordLabel: i18n.translate('xpack.dataFederation.createFlyout.clickhouse.fields.password', {
    defaultMessage: 'Password',
  }),
};

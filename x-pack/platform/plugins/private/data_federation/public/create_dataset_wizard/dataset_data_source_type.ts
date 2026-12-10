/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { useWatch, type Control } from 'react-hook-form';
import { isObjectStorageDataSourceType, type DataSource, type DataSourceType } from '../../common';
import type { CreateDatasetFormValues } from './create_dataset_form_state';

export const findDataSourceType = (
  dataSources: readonly DataSource[],
  dataSourceName: string
): DataSourceType | undefined =>
  dataSources.find(({ name }) => name === dataSourceName.trim())?.type;

export const isFileDataset = (dataSourceType: DataSourceType | undefined): boolean =>
  dataSourceType === undefined || isObjectStorageDataSourceType(dataSourceType);

export const useDatasetDataSourceType = (
  control: Control<CreateDatasetFormValues>,
  dataSources: readonly DataSource[]
): DataSourceType | undefined => {
  const dataSourceName = useWatch({ control, name: 'data_source' });
  return findDataSourceType(dataSources, dataSourceName ?? '');
};

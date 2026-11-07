import * as migration_20261107_192537_initial from './20261107_192537_initial';
import * as migration_20261107_200907_service_icons from './20261107_200907_service_icons';
import * as migration_20261107_204033_media_storage_fields from './20261107_204033_media_storage_fields';

export const migrations = [
  {
    up: migration_20261107_192537_initial.up,
    down: migration_20261107_192537_initial.down,
    name: '20261107_192537_initial',
  },
  {
    up: migration_20261107_200907_service_icons.up,
    down: migration_20261107_200907_service_icons.down,
    name: '20261107_200907_service_icons',
  },
  {
    up: migration_20261107_204033_media_storage_fields.up,
    down: migration_20261107_204033_media_storage_fields.down,
    name: '20261107_204033_media_storage_fields'
  },
];

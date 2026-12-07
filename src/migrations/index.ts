import * as migration_20261107_192537_initial from './20261107_192537_initial';
import * as migration_20261107_200907_service_icons from './20261107_200907_service_icons';
import * as migration_20261107_204033_media_storage_fields from './20261107_204033_media_storage_fields';
import * as migration_20261126_041512_experience_details from './20261126_041512_experience_details';
import * as migration_20261129_014625_experience_constellations from './20261129_014625_experience_constellations';
import * as migration_20261207_002744_experience_mobile_title from './20261207_002744_experience_mobile_title';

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
    name: '20261107_204033_media_storage_fields',
  },
  {
    up: migration_20261126_041512_experience_details.up,
    down: migration_20261126_041512_experience_details.down,
    name: '20261126_041512_experience_details',
  },
  {
    up: migration_20261129_014625_experience_constellations.up,
    down: migration_20261129_014625_experience_constellations.down,
    name: '20261129_014625_experience_constellations',
  },
  {
    up: migration_20261207_002744_experience_mobile_title.up,
    down: migration_20261207_002744_experience_mobile_title.down,
    name: '20261207_002744_experience_mobile_title'
  },
];

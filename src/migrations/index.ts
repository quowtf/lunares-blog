import * as migration_20250715_220000_add_story_telemetry_fields from './20250715_220000_add_story_telemetry_fields'
import * as migration_20250717_220000_add_media_block_size_alignment from './20250717_220000_add_media_block_size_alignment'
import * as migration_20250720_190000_add_cafe_post_type_and_badge_tags from './20250720_190000_add_cafe_post_type_and_badge_tags'
import * as migration_20250721_220000_add_user_verification_fields from './20250721_220000_add_user_verification_fields'
import * as migration_20260921_190000_drop_post_to_stories from './20260921_190000_drop_post_to_stories'
import * as migration_20261106_193500_add_private_media_collection from './20261106_193500_add_private_media_collection'
import * as migration_20261106_201500_add_private_media_locked_rels from './20261106_201500_add_private_media_locked_rels'
import * as migration_20261115_220000_add_archived_post_media_privacy from './20261115_220000_add_archived_post_media_privacy'
import * as migration_20261115_223000_add_media_always_public from './20261115_223000_add_media_always_public'
import * as migration_20261116_003500_add_activities_stats from './20261116_003500_add_activities_stats'
import * as migration_20261116_120000_simplify_boulder_stats from './20261116_120000_simplify_boulder_stats'
import * as migration_20261124_021608_add_reset_password_requested_at from './20261124_021608_add_reset_password_requested_at'
import * as migration_20261129_173000_add_showcase_post_type from './20261129_173000_add_showcase_post_type'

export const migrations = [
  {
    up: migration_20250715_220000_add_story_telemetry_fields.up,
    down: migration_20250715_220000_add_story_telemetry_fields.down,
    name: '20250715_220000_add_story_telemetry_fields',
  },
  {
    up: migration_20250717_220000_add_media_block_size_alignment.up,
    down: migration_20250717_220000_add_media_block_size_alignment.down,
    name: '20250717_220000_add_media_block_size_alignment',
  },
  {
    up: migration_20250720_190000_add_cafe_post_type_and_badge_tags.up,
    down: migration_20250720_190000_add_cafe_post_type_and_badge_tags.down,
    name: '20250720_190000_add_cafe_post_type_and_badge_tags',
  },
  {
    up: migration_20250721_220000_add_user_verification_fields.up,
    down: migration_20250721_220000_add_user_verification_fields.down,
    name: '20250721_220000_add_user_verification_fields',
  },
  {
    up: migration_20260921_190000_drop_post_to_stories.up,
    down: migration_20260921_190000_drop_post_to_stories.down,
    name: '20260921_190000_drop_post_to_stories',
  },
  {
    up: migration_20261106_193500_add_private_media_collection.up,
    down: migration_20261106_193500_add_private_media_collection.down,
    name: '20261106_193500_add_private_media_collection',
  },
  {
    up: migration_20261106_201500_add_private_media_locked_rels.up,
    down: migration_20261106_201500_add_private_media_locked_rels.down,
    name: '20261106_201500_add_private_media_locked_rels',
  },
  {
    up: migration_20261115_220000_add_archived_post_media_privacy.up,
    down: migration_20261115_220000_add_archived_post_media_privacy.down,
    name: '20261115_220000_add_archived_post_media_privacy',
  },
  {
    up: migration_20261115_223000_add_media_always_public.up,
    down: migration_20261115_223000_add_media_always_public.down,
    name: '20261115_223000_add_media_always_public',
  },
  {
    up: migration_20261116_003500_add_activities_stats.up,
    down: migration_20261116_003500_add_activities_stats.down,
    name: '20261116_003500_add_activities_stats',
  },
  {
    up: migration_20261116_120000_simplify_boulder_stats.up,
    down: migration_20261116_120000_simplify_boulder_stats.down,
    name: '20261116_120000_simplify_boulder_stats',
  },
  {
    up: migration_20261124_021608_add_reset_password_requested_at.up,
    down: migration_20261124_021608_add_reset_password_requested_at.down,
    name: '20261124_021608_add_reset_password_requested_at',
  },
  {
    up: migration_20261129_173000_add_showcase_post_type.up,
    down: migration_20261129_173000_add_showcase_post_type.down,
    name: '20261129_173000_add_showcase_post_type',
  },
]

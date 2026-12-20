// Add, remove and reorder cards here. Entity IDs are listed in Home Assistant
// under Developer Tools > States. Icons are Material Design Icons names
// (https://pictogrammers.com/library/mdi/); leave them out to use a default.

export interface BaseCard {
  entity: string
  /** Defaults to the entity's friendly name. */
  name?: string
  icon?: string
}

export type LightCardConfig = BaseCard & { type: 'light' }
export type ClimateCardConfig = BaseCard & { type: 'climate'; step?: number }
export type SensorCardConfig = BaseCard & { type: 'sensor'; humidityEntity?: string }
export type ButtonCardConfig = BaseCard & { type: 'button' }

export type MediaCardConfig = BaseCard & { type: 'media' }

export type CardConfig =
  | LightCardConfig
  | ClimateCardConfig
  | SensorCardConfig
  | ButtonCardConfig
  | MediaCardConfig

export interface SectionConfig {
  title: string
  cards: CardConfig[]
}

/** Shown beside the clock. Set to '' to hide it. */
export const weatherEntity: string = 'weather.forecast_home'

export const sections: SectionConfig[] = [
  {
    title: 'Lights',
    cards: [
      { type: 'light', entity: 'light.signify_netherlands_b_v_lca006', name: 'Living room lamp', icon: 'mdi:floor-lamp' },
      { type: 'light', entity: 'light.bedroom_light', name: 'Bedroom', icon: 'mdi:bed' },
      { type: 'light', entity: 'light.spare_bedroom_light', name: 'Spare bedroom' },
    ],
  },
  {
    title: 'Plugs and radio',
    cards: [
      // The light card toggles switches too.
      { type: 'light', entity: 'switch.desk_plug', name: 'Desk', icon: 'mdi:desk' },
      { type: 'light', entity: 'switch.speakers_plug', name: 'Speakers', icon: 'mdi:speaker' },
      { type: 'light', entity: 'switch.hallway_smart_plug', name: 'Hallway plug', icon: 'mdi:power-socket-uk' },
      { type: 'button', entity: 'automation.play_bbc_radio_6_music', name: '6 Music', icon: 'mdi:radio' },
    ],
  },
  {
    title: 'Temperature and speakers',
    cards: [
      {
        type: 'sensor',
        entity: 'sensor.living_room_temperature_temperature',
        humidityEntity: 'sensor.living_room_temperature_humidity',
        name: 'Living room',
      },
      { type: 'sensor', entity: 'sensor.hallway_motion_sensor_temperature', name: 'Hallway' },
      { type: 'media', entity: 'media_player.living_room_speaker', name: 'Living room' },
      { type: 'media', entity: 'media_player.bedroom_google_home', name: 'Bedroom' },
    ],
  },
]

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

export type CardConfig =
  | LightCardConfig
  | ClimateCardConfig
  | SensorCardConfig
  | ButtonCardConfig

export interface SectionConfig {
  title: string
  cards: CardConfig[]
}

export const sections: SectionConfig[] = [
  {
    title: 'Lights',
    cards: [
      { type: 'light', entity: 'light.living_room', name: 'Living room', icon: 'mdi:sofa' },
      { type: 'light', entity: 'light.kitchen', name: 'Kitchen', icon: 'mdi:ceiling-light' },
      { type: 'light', entity: 'light.bedroom', name: 'Bedroom', icon: 'mdi:bed' },
      { type: 'light', entity: 'light.hallway', name: 'Hallway' },
    ],
  },
  {
    title: 'Heating',
    cards: [
      { type: 'climate', entity: 'climate.living_room', name: 'Living room' },
      { type: 'climate', entity: 'climate.bedroom', name: 'Bedroom' },
      {
        type: 'sensor',
        entity: 'sensor.outside_temperature',
        humidityEntity: 'sensor.outside_humidity',
        name: 'Outside',
      },
      { type: 'sensor', entity: 'sensor.bathroom_humidity', name: 'Bathroom' },
    ],
  },
  {
    title: 'Actions',
    cards: [
      { type: 'button', entity: 'scene.movie_night', name: 'Movie night', icon: 'mdi:movie-open' },
      { type: 'button', entity: 'scene.good_night', name: 'Good night', icon: 'mdi:weather-night' },
      { type: 'button', entity: 'script.all_lights_off', name: 'All off', icon: 'mdi:power' },
    ],
  },
]

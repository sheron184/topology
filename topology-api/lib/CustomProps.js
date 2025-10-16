/**
 * |||||||||||||||||||||||||||||
 * ||                         ||
 * || Right Drawer Properties ||
 * ||                         ||
 * |||||||||||||||||||||||||||||
 *
 * This file contains all the custom props for each node type in the Right Drawer Editor.
 *
 * Define your props for each node type here.
 * These properties will be assigned to each node.
 *
 * Set enable as needed to disable sections in right drawer editor.
 *
 * ### PROPS ###
 *
 *  [x] custom_component - This should be a react compnent.
 *  If you need a totally custom inputs and layout to your node user defined data you can use this.
 *
 * * In order to disable certian tab in right drawer editor set enable to false
 *
 */

/**
 * GeneralProps is an object that defines the default properties for various entities
 * such as host, service, hostgroup, servicegroup, label, metric, map, metrictable, geomap, and metricsgraph.
 * Each entity has its own set of properties with default values.
 *
 * @typedef {Object} GeneralProps
 * @property {Object} host - Properties for a host entity.
 * @property {string|null} host.host_name - The name of the host.
 * @property {boolean} host.enable - Whether the host is enabled.
 * @property {string|null} host.host_id - The ID of the host.
 *
 * @property {Object} service - Properties for a service entity.
 * @property {string|null} service.service_description - The description of the service.
 * @property {string|null} service.service_id - The ID of the service.
 * @property {string|null} service.host_id - The ID of the host associated with the service.
 * @property {boolean} service.enable - Whether the service is enabled.
 * @property {string|null} service.host_name - The name of the host associated with the service.
 *
 * @property {Object} hostgroup - Properties for a hostgroup entity.
 * @property {string|null} hostgroup.group_name - The name of the hostgroup.
 * @property {boolean} hostgroup.enable - Whether the hostgroup is enabled.
 * @property {string|null} hostgroup.group_id - The ID of the hostgroup.
 *
 * @property {Object} servicegroup - Properties for a servicegroup entity.
 * @property {string|null} servicegroup.group_name - The name of the servicegroup.
 * @property {boolean} servicegroup.enable - Whether the servicegroup is enabled.
 * @property {string|null} servicegroup.group_id - The ID of the servicegroup.
 *
 * @property {Object} label - Properties for a label entity.
 * @property {string} label.label - The label text.
 * @property {boolean} label.enable - Whether the label is enabled.
 * @property {string} label.custom_component - The custom component associated with the label.
 *
 * @property {Object} metric - Properties for a metric entity.
 * @property {string|null} metric.service_id - The ID of the service associated with the metric.
 * @property {string|null} metric.service_description - The description of the service associated with the metric.
 * @property {string|null} metric.metric_id - The ID of the metric.
 * @property {string|null} metric.metric_name - The name of the metric.
 * @property {boolean} metric.enable - Whether the metric is enabled.
 * @property {string|null} metric.host_id - The ID of the host associated with the metric.
 * @property {string|null} metric.host_name - The name of the host associated with the metric.
 *
 * @property {Object} map - Properties for a map entity.
 * @property {string|null} map.map_name - The name of the map.
 * @property {boolean} map.enable - Whether the map is enabled.
 * @property {string|null} map.map_id - The ID of the map.
 *
 * @property {Object} metrictable - Properties for a metrictable entity.
 * @property {string|null} metrictable.service_id - The ID of the service associated with the metrictable.
 * @property {string|null} metrictable.service_description - The description of the service associated with the metrictable.
 * @property {string|null} metrictable.host_id - The ID of the host associated with the metrictable.
 * @property {string|null} metrictable.host_name - The name of the host associated with the metrictable.
 * @property {boolean} metrictable.enable - Whether the metrictable is enabled.
 * @property {boolean} metrictable.show_all_metrics - Whether to show all metrics in the metrictable.
 * @property {Array} metrictable.selected_metrics - The selected metrics to be shown in the metrictable.
 *
 * @property {Object} geomap - Properties for a geomap entity.
 * @property {string} geomap.custom_component - The custom component associated with the geomap.
 * @property {Object} geomap.objects - The objects associated with the geomap.
 * @property {Array} geomap.objects.host - The hosts associated with the geomap.
 * @property {Array} geomap.objects.service - The services associated with the geomap.
 * @property {Array} geomap.objects.hostgroup - The hostgroups associated with the geomap.
 * @property {Array} geomap.objects.servicegroup - The servicegroups associated with the geomap.
 * @property {boolean} geomap.enable - Whether the geomap is enabled.
 * @property {number} geomap.lat - The latitude for the geomap.
 * @property {number} geomap.long - The longitude for the geomap.
 * @property {string} geomap.label - The label for the geomap.
 *
 * @property {Object} metricsgraph - Properties for a metricsgraph entity.
 * @property {string|null} metricsgraph.service_id - The ID of the service associated with the metricsgraph.
 * @property {string|null} metricsgraph.service_description - The description of the service associated with the metricsgraph.
 * @property {string|null} metricsgraph.host_id - The ID of the host associated with the metricsgraph.
 * @property {string|null} metricsgraph.host_name - The name of the host associated with the metricsgraph.
 * @property {boolean} metricsgraph.enable - Whether the metricsgraph is enabled.
 * @property {boolean} metricsgraph.show_all_metrics - Whether to show all metrics in the metricsgraph.
 * @property {Array} metricsgraph.selected_metrics - The selected metrics to be shown in the metricsgraph.
 */

const GeneralProps = {
  host: {
    host_name: null,
    enable: true,
    host_id: null,
  },

  service: {
    service_description: null,
    service_id: null,
    host_id: null,
    enable: true,
    host_name: null,
  },

  hostgroup: {
    group_name: null,
    enable: true,
    group_id: null,
  },
  servicegroup: {
    group_name: null,
    enable: true,
    group_id: null,
  },
  label: {
    label: "Label",
    enable: true,
    custom_component: "LabelGeneralView",
  },
  metric: {
    service_id: null,
    service_description: null,
    metric_id: null,
    metric_name: null,
    enable: true,
    host_id: null,
    host_name: null,
  },
  map: {
    map_name: null,
    enable: true,
    map_id: null,
  },
  metrictable: {
    service_id: null,
    service_description: null,
    host_id: null,
    host_name: null,
    enable: true,
    show_all_metrics: false,
    selected_metrics: [],
  },
  geomap: {
    custom_component: "GeoMapGeneralView",
    objects: {
      host: [],
      service: [],
      hostgroup: [],
      servicegroup: [],
    },
    enable: true,
    lat: 23,
    long: 34,
    label: "Label",
  },
  metricsgraph: {
    service_id: null,
    service_description: null,
    host_id: null,
    host_name: null,
    enable: true,
    show_all_metrics: false,
    selected_metrics: [],
  },
};

const AppearanceProps = {
  label: {
    background: "#ccc",
    fontColor: "#111",
    enable: true,
    fontSize: 20,
  },
  rectangle: {
    border_color: "#ccc",
    enable: true,
    background: "transparent",
    opacity: 1,
  },
  circle: {
    border_color: "#ccc",
    enable: true,
    background: "transparent",
    opacity: 1,
  },
  triangle: {
    border_color: "#ccc",
    enable: true,
    background: "transparent",
    opacity: 1,
  },
  geomap: {
    viewType: null,
    iconSet: null,
    iconSize: null,
    enable: false,
  },
  metrictable: {
    viewType: null,
    iconSet: null,
    iconSize: null,
    enable: false,
  },
  host: {
    viewType: null,
    iconSet: null,
    iconSize: null,
    enable: true,
  },
  service: {
    viewType: null,
    iconSet: null,
    iconSize: null,
    enable: true,
  },
  servicegroup: {
    viewType: null,
    iconSet: null,
    iconSize: null,
    enable: true,
  },
  hostgroup: {
    viewType: null,
    iconSet: null,
    iconSize: null,
    enable: true,
  },
  map: {
    viewType: null,
    iconSet: null,
    iconSize: null,
    enable: true,
  },
  media: {
    viewType: null,
    iconSet: null,
    iconSize: null,
    enable: true,
  },
  metric: {
    enable: true,
    font_size: 20,
  },
};

const LabelProps = {
  icon: {
    enable: false,
  },
  circle: {
    enable: false,
  },
  rectangle: {
    enable: false,
  },
  triangle: {
    enable: false,
  },
  label: {
    enable: false,
  },
  geomap: {
    enable: false,
  },
  host: {
    enable: true,
  },
  service: {
    enable: true,
  },
  servicegroup: {
    enable: true,
  },
  hostgroup: {
    enable: true,
  },
  map: {
    enable: true,
  },
  media: {
    enable: true,
  },
};

const StatusProps = {
  icon: {
    enable: false,
  },
  circle: {
    enable: false,
  },
  rectangle: {
    enable: false,
  },
  triangle: {
    enable: false,
  },
  label: {
    enable: false,
  },
  geomap: {
    enable: false,
  },
};

const ActionProps = {
  icon: {
    enable: false,
  },
  circle: {
    enable: false,
  },
  rectangle: {
    enable: false,
  },
  triangle: {
    enable: false,
  },
  label: {
    enable: false,
  },
  geomap: {
    enable: false,
  },
};

const WorldMapProps = {
  icon: {
    enable: false,
  },
  circle: {
    enable: false,
  },
  rectangle: {
    enable: false,
  },
  triangle: {
    enable: false,
  },
  label: {
    enable: false,
  },
  geomap: {
    enable: false,
  },
};

const CustomProps = {
  label: {
    rotation: 0,
  },
};

module.exports.GeneralProps = GeneralProps;
module.exports.AppearanceProps = AppearanceProps;
module.exports.LabelProps = LabelProps;
module.exports.StatusProps = StatusProps;
module.exports.ActionProps = ActionProps;
module.exports.WorldMapProps = WorldMapProps;
module.exports.CustomProps = CustomProps;

import { chartProps, Demo, tickets } from "../../heatmap";

export default {
    "Custom layout": () => (
        <Demo
            hint='The custom layout is a JSON text that is merged into the Plotly layout. Here {"title": {"text": "Tickets this week"}} adds a title above the chart.'
            props={() =>
                chartProps(
                    tickets,
                    { sorted: true },
                    { enableAdvancedOptions: true, customLayout: '{"title": {"text": "Tickets this week"}}' }
                )
            }
        />
    ),
    "Custom configuration": () => (
        <Demo
            hint='The custom configuration is merged into the Plotly configuration. Here {"displayModeBar": true} keeps the Plotly toolbar visible.'
            props={() =>
                chartProps(
                    tickets,
                    { sorted: true },
                    { enableAdvancedOptions: true, customConfigurations: '{"displayModeBar": true}' }
                )
            }
        />
    ),
    "Custom series options": () => (
        <Demo
            hint='The custom series options are merged into the series. Here {"xgap": 8, "ygap": 8} widens the gaps between the cells.'
            props={() =>
                chartProps(
                    tickets,
                    { sorted: true },
                    { enableAdvancedOptions: true, customSeriesOptions: '{"xgap": 8, "ygap": 8}' }
                )
            }
        />
    )
};

import { Demo } from "../../pieChart";

export default {
    "Custom layout": () => (
        <Demo
            hint='Custom layout is JSON for the Plotly layout. Here it adds a title and a light background: {"title": {"text": "Sales by product"}, "paper_bgcolor": "#f7f8fa"}.'
            options={{ colors: true }}
            patch={{
                enableAdvancedOptions: true,
                customLayout: '{"title": {"text": "Sales by product"}, "paper_bgcolor": "#f7f8fa"}'
            }}
        />
    ),
    "Custom configuration": () => (
        <Demo
            hint='Custom configuration is JSON for the Plotly config. Without it there is no mode bar; here {"displayModeBar": true} shows it.'
            options={{ colors: true }}
            patch={{ enableAdvancedOptions: true, customConfigurations: '{"displayModeBar": true}' }}
        />
    ),
    "Custom series options": () => (
        <Demo
            hint='Custom series options is JSON for the Plotly trace. Here Chairs is pulled out of the pie and each slice shows its name and value: {"pull": [0.1, 0, 0, 0, 0], "textinfo": "label+value"}.'
            options={{ colors: true }}
            patch={{
                enableAdvancedOptions: true,
                customSeriesOptions: '{"pull": [0.1, 0, 0, 0, 0], "textinfo": "label+value"}'
            }}
        />
    )
};

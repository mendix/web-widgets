import { Demo } from "../../Demo";

export default {
    Table: () => (
        <Demo
            hint="Pipes split the columns. The row of dashes under the header is required."
            markdown={["| Product | Price |", "| --- | --- |", "| Apple | 1.20 |", "| Pear | 1.50 |"].join("\n")}
        />
    ),
    Alignment: () => (
        <Demo
            hint="Colons in the row of dashes align the column: left, centered or right."
            markdown={[
                "| Left | Center | Right |",
                "| :--- | :---: | ---: |",
                "| a | b | c |",
                "| longer text | longer text | longer text |"
            ].join("\n")}
        />
    ),
    "Formatting inside cells": () => (
        <Demo
            hint="Cells can hold the same inline formatting as a paragraph."
            markdown={[
                "| Name | Note |",
                "| --- | --- |",
                "| **Bold** | *italic* and `code` |",
                "| [Link](https://www.mendix.com) | ~~old~~ |"
            ].join("\n")}
        />
    )
};

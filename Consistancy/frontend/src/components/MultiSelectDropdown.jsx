import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import "../styles/MultiSelectDropdown.css";

function MultiSelectDropdown({
    label,
    options,
    selected,
    onChange,
    allLabel,
}) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    const isAll = selected.includes("ALL");

    const filteredOptions = options.filter((item) =>
        item.toLowerCase().includes(search.toLowerCase())
    );

    const toggleValue = (value) => {
        if (value === "ALL") {
            onChange(["ALL"]);
            return;
        }

        let updated = isAll ? [] : [...selected];

        if (updated.includes(value)) {
            updated = updated.filter((item) => item !== value);
        } else {
            updated.push(value);
        }

        onChange(updated.length === 0 ? ["ALL"] : updated);
    };

    const displayText = isAll
        ? allLabel
        : `${selected.length} selected`;

    return (
        <div className="ms-field">
            <label>{label}</label>

            <div
                className="ms-control"
                onClick={() => setOpen(!open)}
            >
                <span>{displayText}</span>
                <ChevronDown size={18} />
            </div>

            {open && (
                <div className="ms-menu">
                    <div className="ms-search">
                        <Search size={16} />
                        <input
                            placeholder={`Search ${label.toLowerCase()}...`}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <label className="ms-option">
                        <input
                            type="checkbox"
                            checked={isAll}
                            onChange={() => toggleValue("ALL")}
                        />
                        <span>{allLabel}</span>
                    </label>

                    {filteredOptions.map((item) => (
                        <label className="ms-option" key={item}>
                            <input
                                type="checkbox"
                                checked={!isAll && selected.includes(item)}
                                onChange={() => toggleValue(item)}
                            />
                            <span>{item}</span>
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
}

export default MultiSelectDropdown;
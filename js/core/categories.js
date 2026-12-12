let CATEGORIES = [];

async function loadCategories() {
    const data = await api("api/categories.php");
    CATEGORIES = data.categories;
}

function fillCategories(select, selected = "") {
    CATEGORIES.forEach(category => {
        select.add(
            new Option(
                category.type_name,
                category.type_id,
                false,
                category.type_id === Number(selected)
            )
        );
    });
}
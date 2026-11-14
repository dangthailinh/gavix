package com.gavix.games;

import com.gavix.shared.ApiException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

final class GameCategories {
    private static final Set<String> ALLOWED = Set.of("action", "adventure", "puzzle", "casual", "simulation");
    private GameCategories() {}
    static List<String> resolve(String primary, List<String> values) {
        var categories = values == null ? List.of(primary) : values;
        if (categories.isEmpty() || categories.size() > 5 || categories.stream().anyMatch(value -> value == null || !ALLOWED.contains(value))
                || new HashSet<>(categories).size() != categories.size() || !categories.getFirst().equals(primary))
            throw new ApiException(422, "INVALID_CATEGORIES");
        return List.copyOf(categories);
    }
    static String sqlArray(List<String> values) { return "{" + String.join(",", values) + "}"; }
}

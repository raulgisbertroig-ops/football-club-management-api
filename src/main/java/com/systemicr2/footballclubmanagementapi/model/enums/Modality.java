package com.systemicr2.footballclubmanagementapi.model.enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum Modality {
    F11(11),
    F8(8),
    F7(7),
    FUTSAL(5);

    private final int startersLimit;
}

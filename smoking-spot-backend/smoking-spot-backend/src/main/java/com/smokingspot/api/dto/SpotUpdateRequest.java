package com.smokingspot.api.dto;

import com.smokingspot.api.entity.SpotType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SpotUpdateRequest {

    @NotBlank(message = "スポットの名前を入力してください")
    private String name;

    @NotNull(message = "屋外/屋内を選択してください")
    private SpotType type;

    private boolean hasAshtray;

    private String memo;

    private String photoUrl;
}

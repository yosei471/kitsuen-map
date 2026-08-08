package com.smokingspot.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReviewCreateRequest {

    @NotBlank(message = "コメントを入力してください")
    private String comment;

    @Min(value = 1, message = "評価は1〜5で入力してください")
    @Max(value = 5, message = "評価は1〜5で入力してください")
    private int rating;
}

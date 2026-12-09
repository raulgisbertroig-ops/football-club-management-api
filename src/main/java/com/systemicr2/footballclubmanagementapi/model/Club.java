package com.systemicr2.footballclubmanagementapi.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Entity
@Table(name = "club")
@Getter
@Setter
@NoArgsConstructor
public class Club {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "foundation_year")
    private Integer foundationYear;

    @Column(name = "contact_email", length = 150)
    private String contactEmail;

    @OneToMany(mappedBy = "club", cascade = CascadeType.ALL)
    private List<Team> teams;

    public Club(String name, Integer foundationYear, String contactEmail) {
        this.name = name;
        this.foundationYear = foundationYear;
        this.contactEmail = contactEmail;
    }
}
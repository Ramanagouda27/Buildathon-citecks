import unittest

from clean_schema import clean_scheme, deduplicate_schemes


class CleanSchemaTests(unittest.TestCase):
    def test_unknown_eligibility_values_remain_null(self):
        scheme = clean_scheme({})

        for field in (
            "requiresBpl",
            "requiresDisability",
            "gender",
            "level",
            "active",
        ):
            with self.subTest(field=field):
                self.assertIsNone(scheme[field])

    def test_explicit_values_and_amount_units_are_preserved(self):
        scheme = clean_scheme(
            {
                "requiresBpl": False,
                "requiresDisability": "yes",
                "gender": "Female",
                "level": "Central",
                "active": True,
                "benefitAmount": "₹ 5,000 per month",
                "maxLandAllowed": "2 acres",
            }
        )

        self.assertIs(scheme["requiresBpl"], False)
        self.assertIs(scheme["requiresDisability"], True)
        self.assertEqual(scheme["gender"], "Female")
        self.assertEqual(scheme["level"], "Central")
        self.assertIs(scheme["active"], True)
        self.assertEqual(scheme["benefitAmount"], "₹ 5,000 per month")
        self.assertEqual(scheme["maxLandAllowed"], "2 acres")

    def test_unrecognized_values_do_not_become_defaults(self):
        scheme = clean_scheme(
            {
                "requiresBpl": "unknown",
                "requiresDisability": "not sure",
                "gender": "unspecified",
                "level": "unknown",
                "active": "unknown",
            }
        )

        for field in (
            "requiresBpl",
            "requiresDisability",
            "gender",
            "level",
            "active",
        ):
            with self.subTest(field=field):
                self.assertIsNone(scheme[field])

    def test_duplicate_slugs_keep_first_and_missing_slugs_remain(self):
        schemes = [
            {"slug": "duplicate", "id": "first"},
            {"slug": "DUPLICATE", "id": "second"},
            {"slug": None, "id": "without-slug"},
        ]

        unique = deduplicate_schemes(schemes)

        self.assertEqual(
            [(scheme["slug"], scheme["id"]) for scheme in unique],
            [("duplicate", "first"), (None, "without-slug")],
        )


if __name__ == "__main__":
    unittest.main()

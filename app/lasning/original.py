"""EBA:s två original till EBA/GL/2026/06. Används av kallor.py och källkontrollen."""

__version__ = "2026.12.23"

SITE = "https://www.eba.europa.eu"
PAGE = (
    SITE + "/activities/single-rulebook/regulatory-activities/"
    "supervisory-review-and-evaluation-process-srep-and-pillar-2/"
    "guidelines-common-procedures-and-methodologies-supervisory-review-and-"
    "evaluation-process-srep-and"
)
FILES = SITE + "/sites/default/files/"
FOLDER = "/fd5fbfa1-2efb-4122-8e91-4831469d8150/"
URLS = {
    "sv": FILES + "2026-10" + FOLDER + "revised%20Guidelines%20SREP%20and%20"
    "supervisory%20stress%20testing_SV_COR.pdf",
    "en": FILES + "2026-06" + FOLDER + "Final%20Report%20on%20revised%20SREP%20and%20"
    "supervisory%20stress%20testing%20Guidelines.pdf",
}
HASHES = {
    "sv": "59257f9da315b103e54293c911b8d987a2fddb79e3f44f83d70976fa01e5a16b",
    "en": "5d6a789dcf32f3ec7db69e5af27a17180cd0b48bf23bdafe2cd8cd65f1f21804",
}
# Övriga dokument som EBA visar på sidan och som läsaren inte återger.
OTHER = (
    FILES + "2026-06/42084a2d-0de4-4fc8-8ca2-31cb5290e432/"
    "List%20of%20legal%20acts%20facilitating%20SREP%20assessments.pdf",
)
APPLIES = "2027-01-01"
DATES = {"Application date": "01/01/2027", "Compliance deadline": "28/12/2026"}

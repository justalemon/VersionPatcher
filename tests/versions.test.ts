import { describe, expect, test } from "@jest/globals";

import { patchString, VersionType } from "../versionpatcher";

describe("patch all available version types", () => {
    test("patch csproj/csharp", () => {
        expect(patchString("<Version>1.0.0</Version>", "1.2.3", VersionType.csproj)).toBe("<Version>1.2.3</Version>");
    });
    test("patch package.json/npm", () => {
        expect(patchString("{ \"version\": \"1.0.0\" }", "1.2.3", VersionType.npm)).toBe("{ \"version\": \"1.2.3\" }");
    });
    test("patch setup.py/python", () => {
        expect(patchString("version = '1.0.0'", "1.2.3", VersionType.setupPython)).toBe("version = '1.2.3'");
    });
    test("patch __init__.py/python", () => {
        expect(patchString("__version__ = '1.0.0'", "1.2.3", VersionType.initPython)).toBe("__version__ = '1.2.3'");
    });
    test("patch fxmanifest.lua/cfx", () => {
        expect(patchString("version '1.0.0'", "1.2.3", VersionType.cfxmanifest)).toBe("version '1.2.3'");
    });
    test("patch gemspec/ruby", () => {
        expect(patchString("spec.version = \"1.0.0\"", "1.2.3", VersionType.gemspec)).toBe("spec.version = \"1.2.3\"");
    });
    test("patch fxmanifest.lua/cfx", () => {
        expect(patchString("version='1.0.0'", "1.2.3", VersionType.pyproject)).toBe("version='1.2.3'");
    });

    test("invalid csproj", () => {
        expect(() => patchString("INVALID", "1.2.3", VersionType.csproj)).toThrow("Unable to find version string to patch");
    });
});

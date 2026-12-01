export enum VersionType {
    csproj = 0,
    npm = 1,
    setupPython = 2,
    initPython = 3,
    cfxmanifest = 4,
    gemspec = 5,
    pyproject = 6
}

// https://semver.org/#is-there-a-suggested-regular-expression-regex-to-check-a-semver-string
const semVerRegEx = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;
// https://packaging.python.org/en/latest/specifications/version-specifiers/#appendix-parsing-version-strings-with-regular-expressions
const pep440RegEx = /^\s*v?(?:(?:([0-9]+)!)?([0-9]+(?:\.[0-9]+)*)([-_\.]?((a|b|c|rc|alpha|beta|pre|preview))[-_\.]?([0-9]+)?)?((?:-([0-9]+))|(?:[-_\.]?(post|rev|r)[-_\.]?([0-9]+)?))?([-_\.]?(dev)[-_\.]?([0-9]+)?)?)(?:\+([a-z0-9]+(?:[-_\.][a-z0-9]+)*))?\s*$/i;
// regular expressions for obtaining the location
// follows the format prefix-version-suffix
const regexes = {
    // https://learn.microsoft.com/en-us/nuget/reference/msbuild-targets#pack-target
    [VersionType.csproj]: /(<Version>\s*)([0-9a-zA-z\.\-+]+)(\s*<\/Version>)/,
    // https://docs.npmjs.com/cli/v12/configuring-npm/package-json#version
    [VersionType.npm]: /(\"version\":\s*\")([0-9a-zA-z\.\-+]+)(\")/,
    // https://setuptools.pypa.io/en/latest/userguide/quickstart.html#basic-use
    [VersionType.setupPython]: /(version\s*=\s*[\"'])([0-9a-zA-z\.\-+]+)([\"'])/,
    // common de facto standard
    [VersionType.initPython]: /(__version__\s*=\s*[\"'])([0-9a-zA-z\.\-+]+)([\"'])/,
    // https://docs.fivem.net/docs/scripting-reference/resource-manifest/
    [VersionType.cfxmanifest]: /(version\s*["'])([0-9a-zA-z\.\-+]+)(["'])/,
    // https://guides.rubygems.org/specification-reference/#version
    [VersionType.gemspec]: /(\.version\s*=\s*["'])([0-9a-zA-z\.\-+]+)(["'])/,
    // https://packaging.python.org/en/latest/guides/writing-pyproject-toml/#version
    [VersionType.pyproject]: /(version\s*=\s*["'])([0-9a-zA-z\.\-+]+)(["'])/,
};

/**
 * The base class for all VersionPatcher Errors.
 */
export class VersionPatcherError extends Error {
    constructor(message: string) {
        super(message);
    }
}

/**
 * Exception raised when the specified version type is not valid.
 */
export class InvalidVersionTypeError extends VersionPatcherError {
    constructor(versionType: VersionType) {
        super(`Invalid Version Type: ${versionType}`);
    }
}

/**
 * Exception raised when the version that wee need to patch couldn't be found on the string.
 */
export class NotFoundError extends VersionPatcherError {
    constructor() {
        super("Unable to find version string to patch");
    }
}

/**
 * Exception raised when the specified version does not matches PEP440 (for pyproject.toml, __version__.py and setup.py) or Semver (for other formats).
 */
export class InvalidVersionStringError extends VersionPatcherError {
    constructor(version: string) {
        super(`Specified version string does not matches spec: ${version}`);
    }
}

/**
 * Patches the version in a string.
 * @param str The string to patch.
 * @param version The version to apply.
 * @param versionType The type of version to search and patch.
 * @returns The patched string.
 */
export function patchString(str: string, version: string, versionType: VersionType): string {
    const regExPatch = regexes[versionType];

    if (!regExPatch) {
        throw new InvalidVersionTypeError(versionType);
    }

    const regExValiidation = versionType === VersionType.setupPython || versionType === VersionType.initPython || versionType === VersionType.pyproject ? pep440RegEx : semVerRegEx;

    if (!regExValiidation.test(version)) {
        throw new InvalidVersionStringError(version);
    }

    const patched = str.replace(regExPatch, `$1${version}$3`);

    if (str === patched) {
        throw new NotFoundError();
    }

    return patched;
}
